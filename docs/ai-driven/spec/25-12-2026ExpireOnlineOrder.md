# Hủy tự động đơn online quá hạn

**Đặc tả** · 25-12-2026 · FR-ORD-03 · `BR-04` · `BR-05` · `TC-05`

**Tác nhân** · Tác vụ nền của hệ thống

Tác vụ tìm đơn PENDING_PAYMENT đã quá thời hạn giữ hàng 15 phút tính từ lúc tạo đơn.

## Điểm vào

- Lịch chạy OrderExpirationScheduler mỗi 60 giây

## Tiêu chí nghiệm thu

1. Chuyển đơn đủ điều kiện sang CANCELLED. Hoàn đúng số lượng từng SKU và lượt voucher đã dùng, đóng giao dịch PENDING thành FAILED.
2. Quét lần nữa không hoàn tài nguyên lần hai. Đơn đã được xác nhận thanh toán hoặc chưa tới hạn không thuộc diện hủy.

[Kế hoạch thực hiện](../plan/25-12-2026ExpireOnlineOrder.md) · [Mục lục](../README.md)
