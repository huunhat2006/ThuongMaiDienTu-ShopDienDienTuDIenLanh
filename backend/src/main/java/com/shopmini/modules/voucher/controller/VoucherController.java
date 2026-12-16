package com.shopmini.modules.voucher.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.voucher.dto.ValidateVoucherRequest;
import com.shopmini.modules.voucher.dto.VoucherValidationResponse;
import com.shopmini.modules.voucher.service.VoucherService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/vouchers")
public class VoucherController {

    private final VoucherService voucherService;

    public VoucherController(VoucherService voucherService) {
        this.voucherService = voucherService;
    }

    @PostMapping({"/validate", "/apply"})
    public ApiResponse<VoucherValidationResponse> validateOrApply(@Valid @RequestBody ValidateVoucherRequest request) {
        return ApiResponse.ok("Áp dụng mã giảm giá hợp lệ", voucherService.validateVoucher(request));
    }
}
