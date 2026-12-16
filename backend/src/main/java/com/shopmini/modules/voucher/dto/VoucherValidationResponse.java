package com.shopmini.modules.voucher.dto;

import java.math.BigDecimal;

public record VoucherValidationResponse(
        String code,
        String discountType,
        BigDecimal discountValue,
        BigDecimal maxDiscountAmount,
        BigDecimal minOrderValue,
        BigDecimal discountAmount,
        BigDecimal finalAmount
) {
}
