package com.shopmini.modules.admin.dto;

import com.shopmini.modules.order.dto.OrderResponse;
import com.shopmini.modules.order.enums.OrderStatus;
import java.math.BigDecimal;
import java.util.List;

public record DashboardStats(
        AdminDashboardResponse.DashboardKpis kpis,
        List<OrderResponse> recentPendingOrders,
        List<AdminDashboardResponse.LowStockVariantResponse> lowStockVariants,
        List<Period> trend, List<Category> categories, List<Status> statuses, List<Sentiment> sentiments
) {
    public record Period(String period, BigDecimal revenue, long orders) {}
    public record Category(String name, BigDecimal revenue, long quantity) {}
    public record Status(OrderStatus status, long count) {}
    public record Sentiment(String sentiment, long count) {}
}
