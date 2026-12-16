package com.shopmini.modules.catalog.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.Map;

public record AdminVariantRequest(
        Long id,
        Long productId,
        @NotBlank(message = "Mã SKU không được để trống")
        @Size(max = 100, message = "Mã SKU tối đa 100 ký tự")
        String skuCode,
        @NotBlank(message = "Tên phân loại biến thể không được để trống")
        @Size(max = 255, message = "Tên biến thể tối đa 255 ký tự")
        String variantName,
        Map<String, Object> attributes,
        @NotNull(message = "Giá gốc không được để trống")
        @DecimalMin(value = "0.0", message = "Giá gốc phải >= 0")
        BigDecimal originalPrice,
        @NotNull(message = "Giá khuyến mãi không được để trống")
        @DecimalMin(value = "0.0", message = "Giá khuyến mãi phải >= 0")
        BigDecimal salePrice,
        @NotNull(message = "Tồn kho không được để trống")
        @Min(value = 0, message = "Tồn kho phải >= 0")
        Integer stockQuantity
) {
}
