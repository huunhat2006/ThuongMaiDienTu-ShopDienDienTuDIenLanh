# Chỉnh sửa mã giảm giá

**Kế hoạch** · 21-12-2026 · [Đặc tả tương ứng](../spec/21-12-2026UpdateVoucher.md)

## Công việc

- [x] Nạp đúng giá trị thời gian và gửi yêu cầu sửa kèm id đang chọn. [AdminVouchersPage.jsx](../../../frontend/src/pages/admin/AdminVouchersPage.jsx)
- [x] So sánh giới hạn mới với số lượt đã dùng và kiểm tra trùng mã ngoài bản ghi hiện tại. [VoucherService.java](../../../backend/src/main/java/com/shopmini/modules/voucher/service/VoucherService.java)

## Cách kiểm tra lại

Với voucher đã dùng 2 lượt, thử hạ giới hạn xuống 1 rồi nâng lên 4. Chỉ lần thứ hai thành công và số đã dùng vẫn là 2.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
