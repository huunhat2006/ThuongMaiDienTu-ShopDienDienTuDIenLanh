# Đặt hàng thanh toán khi nhận

**Đặc tả** · 23-12-2026 · FR-ORD-03 · `BR-04` · `BR-05` · `BR-10` · `BR-12` · `TC-03`

**Tác nhân** · Khách hàng đã đăng nhập

Người mua chọn paymentMethod là COD và xác nhận các SKU, địa chỉ nhận hàng cùng voucher nếu có.

## Điểm vào

- `POST /api/v1/orders`

## Tiêu chí nghiệm thu

1. Trong một giao dịch, trừ kho, ghi lượt voucher, lưu đơn PENDING_CONFIRMATION với paymentStatus là UNPAID. Lưu bản sao địa chỉ, tên sản phẩm, tên biến thể, đơn giá và số lượng.
2. Thiếu tồn kho, giá thay đổi hoặc voucher không hợp lệ phải hoàn tác toàn bộ. COD hoạt động khi Gemini hoặc cổng trực tuyến không sẵn sàng.

[Kế hoạch thực hiện](../plan/23-12-2026PlaceCodOrder.md) · [Mục lục](../README.md)
