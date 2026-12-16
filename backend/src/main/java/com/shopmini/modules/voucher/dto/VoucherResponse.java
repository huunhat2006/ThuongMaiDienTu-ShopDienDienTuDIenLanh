package com.shopmini.modules.voucher.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record VoucherResponse(
        Long id,
        String code,
        String discountType,
        BigDecimal discountValue,
        BigDecimal maxDiscountAmount,
        BigDecimal minOrderValue,
        int usageLimit,
        int usedCount,
        Instant startDate,
        Instant endDate,
        boolean isActive
) {
}
