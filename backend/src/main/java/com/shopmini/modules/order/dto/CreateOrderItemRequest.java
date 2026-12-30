package com.shopmini.modules.order.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateOrderItemRequest(
        @NotNull(message = "variantId không được để trống")
        Long variantId,
        @NotNull(message = "Số lượng không được để trống")
        @Min(value = 1, message = "Số lượng phải lớn hơn 0")
        Integer quantity,
        BigDecimal unitPrice
) {
    public CreateOrderItemRequest(Long variantId, Integer quantity) {
        this(variantId, quantity, null);
    }
}
