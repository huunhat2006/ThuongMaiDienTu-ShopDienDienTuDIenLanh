# Tạo mã giảm giá

**Kế hoạch** · 21-12-2026 · [Đặc tả tương ứng](../spec/21-12-2026AddVoucher.md)

## Công việc

- [x] Thu thập dữ liệu biểu mẫu và kiểm tra các trường bắt buộc của voucher. [AdminVouchersPage.jsx](../../../frontend/src/pages/admin/AdminVouchersPage.jsx) · [AdminVoucherRequest.java](../../../backend/src/main/java/com/shopmini/modules/voucher/dto/AdminVoucherRequest.java)
- [x] Kiểm tra mã duy nhất, giới hạn theo loại giảm và khoảng hiệu lực trước khi lưu. [VoucherService.java](../../../backend/src/main/java/com/shopmini/modules/voucher/service/VoucherService.java)

## Cách kiểm tra lại

Tạo mã 10% có trần 100.000 đồng, thử tạo lại bằng chữ thường và thử một mã khác thiếu trần. Chỉ mã hợp lệ được lưu.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
