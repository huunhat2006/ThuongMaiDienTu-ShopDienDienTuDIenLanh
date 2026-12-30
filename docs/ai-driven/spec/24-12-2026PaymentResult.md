# Tra cứu kết quả thanh toán

**Đặc tả** · 24-12-2026 · FR-ORD-03 · `BR-11`

**Tác nhân** · Khách hàng đã đăng nhập

Khách quay lại từ COD, VNPay hoặc MoMo. Giao diện lấy mã từ orderCode, vnp_TxnRef hoặc orderId để tra cứu đơn.

## Điểm vào

- Giao diện /payment/{gatewayReturn}
- `GET /api/v1/orders/{code}`

## Tiêu chí nghiệm thu

1. Hiển thị đặt hàng COD thành công khi máy chủ xác nhận đã tạo đơn hợp lệ. Đơn online chỉ báo thành công khi đúng mã, đã PAID và không bị hủy hoặc trả.
2. Không suy ra thành công từ URL. Với PENDING_PAYMENT, tra cứu lại tối đa 5 lần sau lần đầu, cách nhau 2,5 giây. Dừng khi rời trang.

[Kế hoạch thực hiện](../plan/24-12-2026PaymentResult.md) · [Mục lục](../README.md)
