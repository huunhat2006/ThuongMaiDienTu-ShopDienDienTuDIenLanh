package com.shopmini.modules.review.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.repository.ProductRepository;
import com.shopmini.modules.catalog.service.ProductMapper;
import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.entity.OrderItem;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.repository.OrderItemRepository;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.review.dto.AdminReviewResponse;
import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
import com.shopmini.modules.review.dto.CreateReviewRequest;
import com.shopmini.modules.review.dto.ReviewResponse;
import com.shopmini.modules.review.entity.ProductReviewSummary;
import com.shopmini.modules.review.entity.Review;
import com.shopmini.modules.review.event.ReviewCreatedEvent;
import com.shopmini.modules.review.repository.ProductReviewSummaryRepository;
import com.shopmini.modules.review.repository.ReviewRepository;
import com.shopmini.modules.user.entity.User;
import com.shopmini.modules.user.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductReviewSummaryRepository summaryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductMapper productMapper;
    private final ApplicationEventPublisher eventPublisher;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductReviewSummaryRepository summaryRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductMapper productMapper,
            ApplicationEventPublisher eventPublisher
    ) {
        this.reviewRepository = reviewRepository;
        this.summaryRepository = summaryRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productMapper = productMapper;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getVisibleReviewsByProduct(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm");
        }
        return reviewRepository.findVisibleReviewDetailsByProductId(productId).stream()
                .map(row -> new ReviewResponse(
                        ((Number) row[0]).longValue(),
                        (String) row[1],
                        ((Number) row[2]).intValue(),
                        (String) row[3],
                        (String) row[4],
                        row[5] instanceof Timestamp ts ? ts.toInstant() : Instant.now()
                ))
                .toList();
    }

    @Transactional
    public ReviewResponse createReview(Long userId, Long pathProductId, CreateReviewRequest request) {
        Long productId = pathProductId != null ? pathProductId : request.productId();
        if (productId == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "productId không được để trống");
        }
        if (!productRepository.existsById(productId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy người dùng"));

        Order order = resolveEligibleCompletedOrder(userId, productId, request);
        if (reviewRepository.existsByUserIdAndOrderIdAndProductId(userId, order.getId(), productId)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Bạn đã đánh giá sản phẩm này cho đơn hàng này");
        }

        Review review = new Review();
        review.setProductId(productId);
        review.setUserId(userId);
        review.setOrderId(order.getId());
        review.setRating(request.rating().shortValue());
        review.setComment(request.comment().trim());
        review.setVisible(true);

        Review saved = reviewRepository.save(review);
        eventPublisher.publishEvent(new ReviewCreatedEvent(productId));

        String variantName = orderItemRepository.findByOrderIdOrderByIdAsc(order.getId()).stream()
                .filter(oi -> oi.getVariant().getProduct().getId().equals(productId))
                .map(OrderItem::getVariantNameSnapshot)
                .findFirst()
                .orElse("");

        return new ReviewResponse(
                saved.getId(),
                user.getFullName(),
                saved.getRating(),
                variantName,
                saved.getComment(),
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<AdminReviewResponse> getAllAdminReviews() {
        List<Review> reviews = reviewRepository.findAllByOrderByCreatedAtDesc();
        if (reviews.isEmpty()) {
            return List.of();
        }

        Set<Long> productIds = reviews.stream().map(Review::getProductId).collect(Collectors.toSet());
        Set<Long> userIds = reviews.stream().map(Review::getUserId).collect(Collectors.toSet());

        Map<Long, String> productNames = productRepository.findAllById(productIds).stream()
                .collect(Collectors.toMap(Product::getId, Product::getName));
        Map<Long, String> userNames = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, User::getFullName));

        return reviews.stream()
                .map(r -> new AdminReviewResponse(
                        r.getId(),
                        r.getProductId(),
                        productNames.getOrDefault(r.getProductId(), "Sản phẩm #" + r.getProductId()),
                        r.getUserId(),
                        userNames.getOrDefault(r.getUserId(), "Khách hàng #" + r.getUserId()),
                        r.getRating(),
                        r.getComment(),
                        r.isVisible(),
                        r.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public AdminReviewResponse updateReviewVisibility(Long reviewId, boolean isVisible) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy đánh giá"));
        review.setVisible(isVisible);
        Review saved = reviewRepository.save(review);
        summaryRepository.findByProductId(review.getProductId()).ifPresent(summaryRepository::delete);
        eventPublisher.publishEvent(new ReviewCreatedEvent(review.getProductId()));

        String productName = productRepository.findById(saved.getProductId())
                .map(Product::getName)
                .orElse("Sản phẩm #" + saved.getProductId());
        String userName = userRepository.findById(saved.getUserId())
                .map(User::getFullName)
                .orElse("Khách hàng #" + saved.getUserId());

        return new AdminReviewResponse(
                saved.getId(),
                saved.getProductId(),
                productName,
                saved.getUserId(),
                userName,
                saved.getRating(),
                saved.getComment(),
                saved.isVisible(),
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<AiReviewSummaryResponse> getAllAiSummaries() {
        List<ProductReviewSummary> summaries = summaryRepository.findAll(Sort.by(Sort.Direction.DESC, "lastUpdatedAt"));
        if (summaries.isEmpty()) {
            return List.of();
        }
        Set<Long> productIds = summaries.stream().map(ProductReviewSummary::getProductId).collect(Collectors.toSet());
        Map<Long, String> productNames = productRepository.findAllById(productIds).stream()
                .collect(Collectors.toMap(Product::getId, Product::getName));

        return summaries.stream()
                .map(s -> productMapper.toAiSummaryResponse(
                        s,
                        productNames.getOrDefault(s.getProductId(), "Sản phẩm #" + s.getProductId()),
                        s.getAnalyzedReviewCount()
                ))
                .toList();
    }

    private Order resolveEligibleCompletedOrder(Long userId, Long productId, CreateReviewRequest request) {
        if (StringUtils.hasText(request.orderCode()) || request.orderId() != null) {
            Order order = StringUtils.hasText(request.orderCode())
                    ? orderRepository.findByOrderCode(request.orderCode().trim())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn hàng"))
                    : orderRepository.findWithAssociationsById(request.orderId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn hàng"));

            if (!Objects.equals(order.getUser().getId(), userId)) {
                throw new BusinessException(ErrorCode.FORBIDDEN, "Bạn không có quyền đánh giá đơn hàng này");
            }
            if (order.getOrderStatus() != OrderStatus.COMPLETED) {
                throw new BusinessException(ErrorCode.FORBIDDEN, "Chỉ được đánh giá khi đơn hàng đã hoàn thành (COMPLETED)");
            }
            if (!orderItemRepository.existsByOrderIdAndVariantProductId(order.getId(), productId)) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Sản phẩm không nằm trong đơn hàng đã chọn");
            }
            return order;
        }

        List<Order> completedOrders = orderRepository.findCompletedOrdersForProduct(
                userId,
                OrderStatus.COMPLETED,
                productId
        );
        if (completedOrders.isEmpty()) {
            throw new BusinessException(
                    ErrorCode.FORBIDDEN,
                    "Bạn chỉ có thể đánh giá sản phẩm sau khi có đơn hàng COMPLETED chứa sản phẩm này"
            );
        }

        return completedOrders.stream()
                .filter(o -> !reviewRepository.existsByUserIdAndOrderIdAndProductId(userId, o.getId(), productId))
                .findFirst()
                .orElseThrow(() -> new BusinessException(ErrorCode.CONFLICT, "Bạn đã đánh giá sản phẩm này rồi"));
    }
}
