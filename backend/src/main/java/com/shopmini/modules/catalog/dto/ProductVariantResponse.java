package com.shopmini.modules.catalog.dto;

import java.math.BigDecimal;
import java.util.Map;

public record ProductVariantResponse(
        Long id,
        Long productId,
        String skuCode,
        String variantName,
        Map<String, Object> attributes,
        BigDecimal originalPrice,
        BigDecimal salePrice,
        int stockQuantity
) {
}
