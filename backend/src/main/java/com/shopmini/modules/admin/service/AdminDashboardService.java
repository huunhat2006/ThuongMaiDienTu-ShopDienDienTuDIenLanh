package com.shopmini.modules.admin.service;

import com.shopmini.modules.admin.dto.AdminDashboardResponse;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import com.shopmini.modules.order.dto.OrderResponse;
import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.modules.review.repository.ReviewRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminDashboardService {

    private static final int LOW_STOCK_THRESHOLD = 5;
    private static final List<OrderStatus> PENDING_STATUSES = List.of(
            OrderStatus.PENDING_PAYMENT,
            OrderStatus.PENDING_CONFIRMATION,
            OrderStatus.CONFIRMED
    );

    private final OrderRepository orderRepository;
    private final ProductVariantRepository variantRepository;
    private final ReviewRepository reviewRepository;
    private final OrderService orderService;

    public AdminDashboardService(
            OrderRepository orderRepository,
            ProductVariantRepository variantRepository,
            ReviewRepository reviewRepository,
            OrderService orderService
    ) {
        this.orderRepository = orderRepository;
        this.variantRepository = variantRepository;
        this.reviewRepository = reviewRepository;
        this.orderService = orderService;
    }

    public AdminDashboardResponse getDashboardStats() {
        return overview(orderRepository.sumTotalAmountByOrderStatus(OrderStatus.COMPLETED));
    }

    AdminDashboardResponse overview(BigDecimal totalRevenue) {
        long pendingOrdersCount = orderRepository.countByOrderStatusIn(PENDING_STATUSES);
        long lowStockCount = variantRepository.countByStockQuantityLessThanEqual(LOW_STOCK_THRESHOLD);
        long totalReviewsCount = reviewRepository.count();

        List<Order> pendingOrders = orderRepository.findByOrderStatusInOrderByCreatedAtDescIdDesc(
                PENDING_STATUSES,
                PageRequest.of(0, 6)
        );
        List<OrderResponse> recentPendingOrders = orderService.hydrateOrders(pendingOrders, null);

        List<AdminDashboardResponse.LowStockVariantResponse> lowStockVariants = variantRepository
                .findByStockQuantityLessThanEqualOrderByStockQuantityAscIdAsc(LOW_STOCK_THRESHOLD, PageRequest.of(0, 8))
                .stream()
                .map(v -> new AdminDashboardResponse.LowStockVariantResponse(
                        v.getProduct().getId(),
                        v.getProduct().getName(),
                        v.getId(),
                        v.getSkuCode(),
                        v.getVariantName(),
                        v.getStockQuantity(),
                        v.getSalePrice()
                ))
                .toList();

        return new AdminDashboardResponse(
                new AdminDashboardResponse.DashboardKpis(
                        totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
                        pendingOrdersCount,
                        lowStockCount,
                        totalReviewsCount
                ),
                recentPendingOrders,
                lowStockVariants
        );
    }
}
