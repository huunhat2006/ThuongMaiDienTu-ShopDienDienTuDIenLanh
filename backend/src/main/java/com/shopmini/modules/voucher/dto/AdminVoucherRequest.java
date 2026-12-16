package com.shopmini.modules.voucher.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record AdminVoucherRequest(
        @NotBlank(message = "Mã voucher không được để trống")
        @Size(max = 50, message = "Mã voucher tối đa 50 ký tự")
        String code,
        @NotBlank(message = "Loại giảm giá không được để trống")
        String discountType,
        @NotNull(message = "Giá trị giảm không được để trống")
        @DecimalMin(value = "0.01", message = "Giá trị giảm phải lớn hơn 0")
        BigDecimal discountValue,
        BigDecimal maxDiscountAmount,
        @DecimalMin(value = "0.0", message = "Đơn tối thiểu phải >= 0")
        BigDecimal minOrderValue,
        @NotNull(message = "Giới hạn lượt dùng không được để trống")
        @Min(value = 1, message = "Giới hạn lượt dùng phải >= 1")
        Integer usageLimit,
        @NotBlank(message = "Ngày bắt đầu không được để trống")
        String startDate,
        @NotBlank(message = "Ngày kết thúc không được để trống")
        String endDate
) {
}
