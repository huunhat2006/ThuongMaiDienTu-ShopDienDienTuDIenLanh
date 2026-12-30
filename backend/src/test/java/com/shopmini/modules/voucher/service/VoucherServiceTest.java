package com.shopmini.modules.voucher.service;

import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.voucher.dto.ValidateVoucherRequest;
import com.shopmini.modules.voucher.dto.VoucherValidationResponse;
import com.shopmini.modules.voucher.entity.Voucher;
import com.shopmini.modules.voucher.repository.VoucherRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VoucherServiceTest {

    @Mock
    private VoucherRepository voucherRepository;

    @InjectMocks
    private VoucherService voucherService;

    @Test
    void shouldCapPercentDiscountAtMaxDiscountAmount() {
        Voucher voucher = buildVoucher("DIENLANH10", "PERCENT", "10", "500000", "5000000", 10, 0);
        when(voucherRepository.findByCodeIgnoreCase("DIENLANH10")).thenReturn(Optional.of(voucher));

        VoucherValidationResponse result = voucherService.validateVoucher(
                new ValidateVoucherRequest("dienlanh10", new BigDecimal("10000000"))
        );

        assertEquals(new BigDecimal("500000"), result.discountAmount());
        assertEquals(new BigDecimal("9500000"), result.finalAmount());
    }

    @Test
    void shouldRejectWhenSubtotalBelowMinimumOrUsageExhausted() {
        Voucher voucher = buildVoucher("GIAM300K", "FIXED_AMOUNT", "300000", null, "3000000", 5, 5);
        when(voucherRepository.findByCodeIgnoreCase("GIAM300K")).thenReturn(Optional.of(voucher));

        assertThrows(BusinessException.class, () ->
                voucherService.validateVoucher(new ValidateVoucherRequest("GIAM300K", new BigDecimal("4000000"))));
    }

    @Test
    void rejectsExpiredAndBelowMinimumVouchers() {
        Voucher voucher = buildVoucher("CAP", "PERCENT", "10", "500000", "5000000", 2, 0);
        when(voucherRepository.findByCodeIgnoreCase("CAP")).thenReturn(Optional.of(voucher));
        assertThrows(BusinessException.class, () -> voucherService.findAndValidateForOrder("CAP", BigDecimal.TEN));
        voucher.setEndDate(Instant.now().minusSeconds(1));
        assertThrows(BusinessException.class, () -> voucherService.findAndValidateForOrder("CAP", BigDecimal.TEN.pow(7)));
    }

    private Voucher buildVoucher(
            String code,
            String type,
            String value,
            String maxCap,
            String minOrder,
            int limit,
            int used
    ) {
        Voucher v = new Voucher();
        v.setCode(code);
        v.setDiscountType(type);
        v.setDiscountValue(new BigDecimal(value));
        v.setMaxDiscountAmount(maxCap != null ? new BigDecimal(maxCap) : null);
        v.setMinOrderValue(new BigDecimal(minOrder));
        v.setUsageLimit(limit);
        v.setUsedCount(used);
        v.setStartDate(Instant.now().minus(1, ChronoUnit.DAYS));
        v.setEndDate(Instant.now().plus(1, ChronoUnit.DAYS));
        return v;
    }
}
