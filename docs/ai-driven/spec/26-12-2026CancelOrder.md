# Khách hàng hủy đơn

**Đặc tả** · 26-12-2026 · FR-ORD-04 · `BR-04` · `BR-05`

**Tác nhân** · Khách hàng đã đăng nhập

Người mua xác nhận hủy một đơn của mình từ lịch sử mua hàng.

## Điểm vào

- `POST /api/v1/orders/{code}/cancel`

## Tiêu chí nghiệm thu

1. Chỉ PENDING_PAYMENT và PENDING_CONFIRMATION được chuyển sang CANCELLED. Trả kho từng SKU và hoàn lượt voucher nếu đã sử dụng.
2. Từ chối hủy đơn của người khác, đơn đã xác nhận hoặc đã kết thúc. Gửi lại yêu cầu không được cộng kho thêm lần nữa.

[Kế hoạch thực hiện](../plan/26-12-2026CancelOrder.md) · [Mục lục](../README.md)
