# Xem lịch sử đơn mua

**Đặc tả** · 25-12-2026 · FR-ORD-04

**Tác nhân** · Khách hàng đã đăng nhập

Khách xem các đơn thuộc tài khoản của mình theo 6 thẻ gồm Tất cả, Chờ thanh toán, Chờ xác nhận, Đang giao, Hoàn thành và Đã hủy.

## Điểm vào

- `GET /api/v1/orders`
- Giao diện /account?tab=orders

## Tiêu chí nghiệm thu

1. Thẻ Đang giao gồm CONFIRMED và SHIPPING. PENDING_CONFIRMATION thuộc Chờ xác nhận. Đơn RETURNED vẫn xem được ở Tất cả.
2. Không hiển thị đơn của tài khoản khác. Sau khi hủy hoặc đánh giá phải nạp lại danh sách để đồng bộ trạng thái.

[Kế hoạch thực hiện](../plan/25-12-2026ViewOrderHistory.md) · [Mục lục](../README.md)
