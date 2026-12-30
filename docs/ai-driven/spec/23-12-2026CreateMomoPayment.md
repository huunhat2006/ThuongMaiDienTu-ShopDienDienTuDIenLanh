# Tạo giao dịch MoMo

**Đặc tả** · 23-12-2026 · FR-ORD-03 · `BR-05` · `BR-10` · `BR-11` · `TC-04`

**Tác nhân** · Khách hàng đã đăng nhập

Khách chọn paymentMethod là MOMO. Backend gửi yêu cầu captureWallet với orderId, requestId, amount theo đồng, redirectUrl và ipnUrl.

## Điểm vào

- `POST /api/v1/orders`

## Tiêu chí nghiệm thu

1. Tạo đơn PENDING_PAYMENT và giữ kho 15 phút. Chấp nhận payUrl HTTPS khi resultCode bằng 0 và orderId, requestId khớp yêu cầu.
2. Thiếu cấu hình, phản hồi lỗi hoặc sai định danh khiến giao dịch tạo đơn bị hoàn tác. Không chuyển khách đến URL do frontend tự tạo.

[Kế hoạch thực hiện](../plan/23-12-2026CreateMomoPayment.md) · [Mục lục](../README.md)
