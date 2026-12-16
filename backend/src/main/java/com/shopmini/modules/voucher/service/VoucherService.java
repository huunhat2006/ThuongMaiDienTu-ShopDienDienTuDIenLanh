package com.shopmini.modules.voucher.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.voucher.dto.AdminVoucherRequest;
import com.shopmini.modules.voucher.dto.ValidateVoucherRequest;
import com.shopmini.modules.voucher.dto.VoucherResponse;
import com.shopmini.modules.voucher.dto.VoucherValidationResponse;
import com.shopmini.modules.voucher.entity.Voucher;
import com.shopmini.modules.voucher.repository.VoucherRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
public class VoucherService {

    private static final ZoneId APP_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final VoucherRepository voucherRepository;

    public VoucherService(VoucherRepository voucherRepository) {
        this.voucherRepository = voucherRepository;
    }

    @Transactional(readOnly = true)
    public VoucherValidationResponse validateVoucher(ValidateVoucherRequest request) {
        Voucher voucher = findAndValidateForOrder(request.code(), request.subtotalAmount());
        BigDecimal discount = computeDiscount(voucher, request.subtotalAmount());
        BigDecimal finalAmount = request.subtotalAmount().subtract(discount).max(BigDecimal.ZERO);

        return new VoucherValidationResponse(
                voucher.getCode(),
                voucher.getDiscountType(),
                voucher.getDiscountValue(),
                voucher.getMaxDiscountAmount(),
                voucher.getMinOrderValue(),
                discount,
                finalAmount
        );
    }

    public Voucher findAndValidateForOrder(String rawCode, BigDecimal subtotalAmount) {
        String normalizedCode = rawCode.trim().toUpperCase();
        Voucher voucher = voucherRepository.findByCodeIgnoreCase(normalizedCode)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Mã giảm giá không tồn tại"));

        Instant now = Instant.now();
        if (now.isBefore(voucher.getStartDate()) || now.isAfter(voucher.getEndDate())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Mã giảm giá chưa bắt đầu hoặc đã hết hạn");
        }
        if (voucher.getUsedCount() >= voucher.getUsageLimit()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Mã giảm giá đã hết lượt sử dụng");
        }
        if (subtotalAmount.compareTo(voucher.getMinOrderValue()) < 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Đơn hàng chưa đạt giá trị tối thiểu " + voucher.getMinOrderValue().toPlainString() + "₫ để áp dụng mã này"
            );
        }
        return voucher;
    }

    public BigDecimal computeDiscount(Voucher voucher, BigDecimal subtotalAmount) {
        BigDecimal discount;
        if ("PERCENT".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = subtotalAmount.multiply(voucher.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            if (voucher.getMaxDiscountAmount() != null) {
                discount = discount.min(voucher.getMaxDiscountAmount());
            }
        } else {
            discount = voucher.getDiscountValue();
        }
        return discount.min(subtotalAmount).max(BigDecimal.ZERO);
    }

    @Transactional(readOnly = true)
    public List<VoucherResponse> getAllVouchers() {
        return voucherRepository.findAllByOrderByIdDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public VoucherResponse createVoucher(AdminVoucherRequest request) {
        String code = request.code().trim().toUpperCase();
        if (voucherRepository.existsByCodeIgnoreCase(code)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Mã Voucher này đã tồn tại");
        }

        Voucher voucher = new Voucher();
        applyRequest(voucher, request, code);
        return toResponse(voucherRepository.save(voucher));
    }

    @Transactional
    public VoucherResponse updateVoucher(Long id, AdminVoucherRequest request) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy Voucher"));

        String code = request.code().trim().toUpperCase();
        if (voucherRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Mã Voucher này đã tồn tại");
        }
        if (request.usageLimit() < voucher.getUsedCount()) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Giới hạn lượt dùng không được nhỏ hơn số lượt đã sử dụng (" + voucher.getUsedCount() + ")"
            );
        }

        applyRequest(voucher, request, code);
        return toResponse(voucherRepository.save(voucher));
    }

    @Transactional
    public void deleteVoucher(Long id) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy Voucher"));
        if (voucherRepository.countOrdersByVoucherId(id) > 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Không thể xóa Voucher đã được áp dụng trong đơn hàng"
            );
        }
        voucherRepository.delete(voucher);
    }

    private void applyRequest(Voucher voucher, AdminVoucherRequest request, String code) {
        String type = request.discountType().trim().toUpperCase();
        if (!"PERCENT".equals(type) && !"FIXED_AMOUNT".equals(type)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Loại giảm giá phải là PERCENT hoặc FIXED_AMOUNT");
        }
        if ("PERCENT".equals(type)) {
            if (request.discountValue().compareTo(BigDecimal.valueOf(100)) > 0) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Phần trăm giảm giá tối đa là 100%");
            }
            if (request.maxDiscountAmount() == null || request.maxDiscountAmount().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Voucher giảm theo % bắt buộc nhập mức giảm tối đa > 0");
            }
        }

        Instant start = parseTimestamp(request.startDate());
        Instant end = parseTimestamp(request.endDate());
        if (!end.isAfter(start)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Thời gian kết thúc phải sau thời gian bắt đầu");
        }

        voucher.setCode(code);
        voucher.setDiscountType(type);
        voucher.setDiscountValue(request.discountValue());
        voucher.setMaxDiscountAmount("PERCENT".equals(type) ? request.maxDiscountAmount() : null);
        voucher.setMinOrderValue(request.minOrderValue() != null ? request.minOrderValue() : BigDecimal.ZERO);
        voucher.setUsageLimit(request.usageLimit());
        voucher.setStartDate(start);
        voucher.setEndDate(end);
    }

    private Instant parseTimestamp(String raw) {
        String trimmed = raw.trim();
        try {
            return Instant.parse(trimmed);
        } catch (DateTimeParseException ignored) {
            try {
                return LocalDateTime.parse(trimmed).atZone(APP_ZONE).toInstant();
            } catch (DateTimeParseException ex) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Định dạng ngày giờ không hợp lệ: " + raw);
            }
        }
    }

    private VoucherResponse toResponse(Voucher v) {
        Instant now = Instant.now();
        boolean active = !now.isBefore(v.getStartDate())
                && !now.isAfter(v.getEndDate())
                && v.getUsedCount() < v.getUsageLimit();
        return new VoucherResponse(
                v.getId(),
                v.getCode(),
                v.getDiscountType(),
                v.getDiscountValue(),
                v.getMaxDiscountAmount(),
                v.getMinOrderValue(),
                v.getUsageLimit(),
                v.getUsedCount(),
                v.getStartDate(),
                v.getEndDate(),
                active
        );
    }
}
