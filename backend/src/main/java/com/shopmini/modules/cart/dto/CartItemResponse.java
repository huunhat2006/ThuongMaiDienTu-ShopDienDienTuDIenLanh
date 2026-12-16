package com.shopmini.modules.cart.dto;

import java.math.BigDecimal;

public record CartItemResponse(
        Long id,
        Long productId,
        String productSlug,
        String productName,
        String brandName,
        Long categoryId,
        Long variantId,
        String skuCode,
        String variantName,
        BigDecimal unitPrice,
        BigDecimal originalPrice,
        int stockQuantity,
        int quantity,
        String image,
        boolean priceChanged,
        boolean productHidden,
        boolean outOfStock,
        boolean exceedsStock
) {
}
