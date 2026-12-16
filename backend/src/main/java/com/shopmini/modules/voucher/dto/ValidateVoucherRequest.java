package com.shopmini.modules.voucher.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ValidateVoucherRequest(
        @NotBlank(message = "Mã giảm giá không được để trống")
        String code,
        @NotNull(message = "Tổng tiền tạm tính không được để trống")
        @DecimalMin(value = "0.0", message = "Tổng tiền tạm tính phải >= 0")
        @JsonAlias({"subtotal", "orderAmount"})
        BigDecimal subtotalAmount
) {
}
