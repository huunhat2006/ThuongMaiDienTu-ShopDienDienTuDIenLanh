package com.shopmini.modules.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.ai.dto.ReviewSentimentAiResponse;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.repository.ProductRepository;
import com.shopmini.modules.catalog.service.ProductMapper;
import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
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
    private final ProductMapper productMapper;
    private final ObjectMapper objectMapper;

    public AiReviewSummaryService(
            AiIntegrationService aiIntegrationService,
            ProductRepository productRepository,
            ReviewRepository reviewRepository,
            ProductReviewSummaryRepository summaryRepository,
            ProductMapper productMapper,
            ObjectMapper objectMapper
    ) {
        this.aiIntegrationService = aiIntegrationService;
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.summaryRepository = summaryRepository;
        this.productMapper = productMapper;
        this.objectMapper = objectMapper;
    }

    @Async("aiTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onReviewCreated(ReviewCreatedEvent event) {
        refreshSummary(event.productId(), false);
    }

    public void refreshSummary(Long productId, boolean forceRefresh) {
        try {
            doRefreshSummary(productId, forceRefresh);
        } catch (Exception ex) {
            log.warn("AI review summarization skipped/failed for product {} (fail-safe): {}", productId, ex.getClass().getSimpleName());
        }
    }

    public AiReviewSummaryResponse refreshSummaryAndReturn(Long productId, boolean forceRefresh) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));

        ProductReviewSummary saved = doRefreshSummary(productId, forceRefresh);
        if (saved == null) {
            long count = reviewRepository.countByProductIdAndIsVisibleTrue(productId);
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Sản phẩm cần tối thiểu 3 đánh giá hợp lệ để AI tổng hợp (hiện có " + count + ")"
            );
        }
        return productMapper.toAiSummaryResponse(saved, product.getName(), saved.getAnalyzedReviewCount());
    }

    private ProductReviewSummary doRefreshSummary(Long productId, boolean forceRefresh) {
        int count = reviewRepository.countValid(productId);
        if (count < MIN_VALID_REVIEWS) return null;
        ProductReviewSummary existing = summaryRepository.findByProductId(productId).orElse(null);
        if (!forceRefresh && existing != null && existing.getAnalyzedReviewCount() > count - TRIGGER_STEP) {
            return existing;
        }

        List<String> validComments = loadComments(productId);

        if (validComments.size() < MIN_VALID_REVIEWS) {
            return null;
        }

        Product product = productRepository.findById(productId).orElse(null);
        if (product == null) {
            return null;
        }

        ReviewSentimentAiResponse aiResult = aiIntegrationService.summarizeProductReviews(product.getName(), validComments);
        if (reviewRepository.countValid(productId) != count || !validComments.equals(loadComments(productId))) {
            throw new BusinessException(ErrorCode.CONFLICT, "Đánh giá vừa thay đổi. Vui lòng làm mới lại.");
        }
        int[] normalizedPercents = normalizeBreakdown(
                aiResult.sentimentBreakdown().positivePercent(),
                aiResult.sentimentBreakdown().neutralPercent(),
                aiResult.sentimentBreakdown().negativePercent()
        );

        ProductReviewSummary target = existing != null ? existing : new ProductReviewSummary();
        target.setProductId(productId);
        target.setAnalyzedReviewCount(count);
        target.setPositivePercent(normalizedPercents[0]);
        target.setNeutralPercent(normalizedPercents[1]);
        target.setNegativePercent(normalizedPercents[2]);
        target.setOverallSentiment(normalizeSentimentLabel(aiResult.overallSentiment()));
        try {
            target.setProsJson(objectMapper.writeValueAsString(aiResult.pros() != null ? aiResult.pros() : List.of()));
            target.setConsJson(objectMapper.writeValueAsString(aiResult.cons() != null ? aiResult.cons() : List.of()));
        } catch (JsonProcessingException ex) {
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Không thể xử lý dữ liệu tóm tắt AI", ex);
        }
        target.setSummaryText(aiResult.summaryText());
        target.setLastUpdatedAt(Instant.now());

        return summaryRepository.save(target);
    }

    private List<String> loadComments(Long productId) {
        return reviewRepository
                .findByProductIdAndIsVisibleTrueOrderByCreatedAtDesc(productId, PageRequest.of(0, MAX_CONTEXT_REVIEWS))
                .stream().map(Review::getComment).toList();
    }

    private int[] normalizeBreakdown(int pos, int neu, int neg) {
        int p = Math.max(0, Math.min(100, pos));
        int n = Math.max(0, Math.min(100, neu));
        int g = Math.max(0, Math.min(100, neg));
        int sum = p + n + g;
        if (sum == 100) {
            return new int[]{p, n, g};
        }
        if (sum == 0) {
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Tỷ lệ cảm xúc không hợp lệ");
        }
        int scaledP = Math.round((p * 100.0f) / sum);
        int scaledN = Math.round((n * 100.0f) / sum);
        int scaledG = 100 - scaledP - scaledN;
        if (scaledG < 0) {
            scaledP += scaledG;
            scaledG = 0;
        }
        return new int[]{scaledP, scaledN, scaledG};
    }

    private String normalizeSentimentLabel(String raw) {
        if (raw == null || raw.isBlank()) {
            return "TÍCH CỰC";
        }
        String trimmed = raw.trim();
        return trimmed.length() > 30 ? trimmed.substring(0, 30) : trimmed;
    }
}
