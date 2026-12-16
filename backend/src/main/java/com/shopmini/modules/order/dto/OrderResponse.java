package com.shopmini.modules.order.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderCode,
        Instant createdAt,
        String orderStatus,
        String paymentMethod,
        String paymentStatus,
        BigDecimal subtotalAmount,
        BigDecimal discountAmount,
        BigDecimal totalAmount,
        String voucherCode,
        String shippingAddressSnapshot,
        List<OrderItemResponse> items
) {
}
