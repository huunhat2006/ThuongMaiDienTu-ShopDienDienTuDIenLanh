# Xóa mã giảm giá

**Kế hoạch** · 22-12-2026 · [Đặc tả tương ứng](../spec/22-12-2026DeleteVoucher.md)

## Công việc

- [x] Đếm liên kết đơn theo voucherId và từ chối xóa khi đã phát sinh giao dịch. [VoucherRepository.java](../../../backend/src/main/java/com/shopmini/modules/voucher/repository/VoucherRepository.java) · [VoucherService.java](../../../backend/src/main/java/com/shopmini/modules/voucher/service/VoucherService.java)
- [x] Gọi thao tác xóa, cập nhật danh sách khi thành công và hiển thị thông báo khi bị chặn. [AdminVouchersPage.jsx](../../../frontend/src/pages/admin/AdminVouchersPage.jsx)

## Cách kiểm tra lại

Dùng hai mã thử, một mã chưa dùng và một mã đã liên kết với đơn. Xóa lần lượt rồi đọc lại danh sách và đơn liên quan.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
