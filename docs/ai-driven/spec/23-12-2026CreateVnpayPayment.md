# Tạo giao dịch VNPay

**Đặc tả** · 23-12-2026 · FR-ORD-03 · `BR-05` · `BR-10` · `BR-11` · `TC-04`

**Tác nhân** · Khách hàng đã đăng nhập

Khách chọn paymentMethod là VNPAY. Backend tính tổng sau giảm giá và tạo URL chuyển hướng đến VNPay Sandbox.

## Điểm vào

- `POST /api/v1/orders`

## Tiêu chí nghiệm thu

1. Đơn ở PENDING_PAYMENT với giao dịch PENDING và giữ kho 15 phút. Gửi vnp_TxnRef bằng mã đơn, vnp_Amount bằng số đồng nhân 100 và ký HMAC-SHA512.
2. Thiếu thông tin cổng hoặc không tạo được URL HTTPS phải hoàn tác việc tạo đơn, giữ kho và dùng voucher.

[Kế hoạch thực hiện](../plan/23-12-2026CreateVnpayPayment.md) · [Mục lục](../README.md)
