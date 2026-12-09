package com.shopmini.modules.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.modules.ai.dto.ReviewSentimentAiResponse;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.repository.ProductRepository;
import com.shopmini.modules.review.entity.ProductReviewSummary;
import com.shopmini.modules.review.entity.Review;
import com.shopmini.modules.review.event.ReviewCreatedEvent;
import com.shopmini.modules.review.repository.ProductReviewSummaryRepository;
import com.shopmini.modules.review.repository.ReviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.Instant;
import java.util.List;

/**
 * Nghiệp vụ AI 2: Tổng hợp cảm xúc đánh giá bất đồng bộ (@Async) sau mỗi 3 đánh giá mới (BR-07, BR-12).
 */
@Service
public class AiReviewSummaryService {

    private static final Logger log = LoggerFactory.getLogger(AiReviewSummaryService.class);
    private static final int MIN_VALID_REVIEWS = 3;
    private static final int TRIGGER_STEP = 3;
    private static final int MAX_CONTEXT_REVIEWS = 100;

    private final AiIntegrationService aiIntegrationService;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;
    private final ProductReviewSummaryRepository summaryRepository;
    private final ObjectMapper objectMapper;

    public AiReviewSummaryService(
            AiIntegrationService aiIntegrationService,
            ProductRepository productRepository,
            ReviewRepository reviewRepository,
            ProductReviewSummaryRepository summaryRepository,
            ObjectMapper objectMapper
    ) {
        this.aiIntegrationService = aiIntegrationService;
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.summaryRepository = summaryRepository;
        this.objectMapper = objectMapper;
    }

    @Async("aiTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onReviewCreated(ReviewCreatedEvent event) {
        refreshSummary(event.productId(), false);
    }

    public void refreshSummary(Long productId, boolean forceRefresh) {
        try {
            List<String> validComments = reviewRepository
                    .findByProductIdAndIsVisibleTrueOrderByCreatedAtDesc(productId, PageRequest.of(0, MAX_CONTEXT_REVIEWS))
                    .stream()
                    .map(Review::getComment)
                    .filter(comment -> comment != null && comment.trim().length() >= 5)
                    .toList();

            if (validComments.size() < MIN_VALID_REVIEWS) {
                return;
            }

            ProductReviewSummary existing = summaryRepository.findByProductId(productId).orElse(null);
            if (!forceRefresh && existing != null && existing.getAnalyzedReviewCount() > validComments.size() - TRIGGER_STEP) {
                return;
            }

            Product product = productRepository.findById(productId).orElse(null);
            if (product == null) {
                return;
            }

            ReviewSentimentAiResponse aiResult = aiIntegrationService.summarizeProductReviews(product.getName(), validComments);
            ProductReviewSummary target = existing != null ? existing : new ProductReviewSummary();
            target.setProductId(productId);
            target.setAnalyzedReviewCount(validComments.size());
            target.setPositivePercent(aiResult.sentimentBreakdown().positivePercent());
            target.setNeutralPercent(aiResult.sentimentBreakdown().neutralPercent());
            target.setNegativePercent(aiResult.sentimentBreakdown().negativePercent());
            target.setOverallSentiment(aiResult.overallSentiment());
            target.setProsJson(objectMapper.writeValueAsString(aiResult.pros()));
            target.setConsJson(objectMapper.writeValueAsString(aiResult.cons()));
            target.setSummaryText(aiResult.summaryText());
            target.setLastUpdatedAt(Instant.now());

            summaryRepository.save(target);
        } catch (JsonProcessingException ex) {
            log.warn("Failed to serialize AI review summary for product {}: {}", productId, ex.getMessage());
        } catch (Exception ex) {
            log.warn("AI review summarization skipped/failed for product {} (fail-safe): {}", productId, ex.getMessage());
        }
    }
}
