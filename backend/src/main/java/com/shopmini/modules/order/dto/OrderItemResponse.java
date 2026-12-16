package com.shopmini.modules.order.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long productId,
        Long variantId,
        String productNameSnapshot,
        String variantNameSnapshot,
        Long categoryId,
        String brandName,
        BigDecimal unitPrice,
        int quantity,
        boolean reviewed
) {
}
