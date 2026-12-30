# Xem chi tiết đơn mua

**Đặc tả** · 25-12-2026 · FR-ORD-04 · `BR-10` · `TC-03`

**Tác nhân** · Khách hàng đã đăng nhập

Chủ đơn xem thông tin nhận hàng, phương thức thanh toán, số tiền và từng sản phẩm đã mua theo mã đơn.

## Điểm vào

- `GET /api/v1/orders/{code}`

## Tiêu chí nghiệm thu

1. Kết quả gồm shippingAddressSnapshot, productNameSnapshot, variantNameSnapshot, unitPrice, quantity, subtotalAmount, discountAmount và totalAmount tại thời điểm mua.
2. Sửa địa chỉ, tên hoặc giá trong danh mục không làm đổi dữ liệu đã chụp. Tài khoản khác truy vấn đơn nhận 403.

[Kế hoạch thực hiện](../plan/25-12-2026ViewOrderDetail.md) · [Mục lục](../README.md)
