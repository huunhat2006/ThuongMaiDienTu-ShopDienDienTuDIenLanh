package com.shopmini.modules.admin.dto;

import com.shopmini.modules.order.dto.OrderResponse;

import java.math.BigDecimal;
import java.util.List;

public record AdminDashboardResponse(
        DashboardKpis kpis,
        List<OrderResponse> recentPendingOrders,
        List<LowStockVariantResponse> lowStockVariants
) {
    public record DashboardKpis(
            BigDecimal totalRevenue,
            long pendingOrdersCount,
            long lowStockCount,
            long totalReviewsCount
    ) {
    }

    public record LowStockVariantResponse(
            Long productId,
            String productName,
            Long variantId,
            String skuCode,
            String variantName,
            int stockQuantity,
            BigDecimal salePrice
    ) {
    }
}
