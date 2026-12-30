# Thanh toán Sandbox

Chỉ cấu hình khóa trong môi trường backend. FRONTEND_URL dùng cho đường dẫn quay lại, BACKEND_PUBLIC_URL dùng cho IPN. Cổng cần gọi được endpoint IPN qua HTTPS để kiểm tra từ xa. Đường dẫn trình duyệt chỉ giúp tìm mã đơn, trang kết quả đọc trạng thái bằng tài khoản người mua.

| Cổng | Tạo giao dịch | IPN |
|---|---|---|
| VNPay | Đặt VNPAY_TMN_CODE, VNPAY_HASH_SECRET, VNPAY_PAY_URL. Ký HMAC-SHA512. | GET /api/v1/payments/vnpay/ipn. Phản hồi RspCode và Message theo giao thức cổng. |
| MoMo | Đặt MOMO_PARTNER_CODE, MOMO_ACCESS_KEY, MOMO_SECRET_KEY và MOMO_ENDPOINT. POST captureWallet, nhận payUrl. | POST /api/v1/payments/momo/ipn. Trả 204 khi tiếp nhận thành công. |

[MoMo captureWallet](https://developers.momo.vn/v3/docs/payment/api/wallet/onetime/) dùng MOMO_ALGORITHM=HmacSHA256 mặc định. Chỉ chọn HmacSHA512 cho máy chủ mô phỏng hợp đồng môn học. Thuật toán được cấu hình sẵn cho cả hai chiều, không lấy từ payload.

Đơn online giữ hàng và lượt voucher trong 15 phút. Backend đối chiếu chữ ký, cổng, số tiền, trạng thái và thời hạn. IPN thành công lặp lại không ghi nhận doanh thu hoặc trừ kho lần hai. Job hoàn kho và lượt voucher cho đơn hết hạn. Nếu không tạo được URL, giao dịch tạo đơn rollback. COD hoạt động độc lập.

CommerceTest, PaymentServiceTest và MomoGatewayStrategyTest dùng khóa tạm, máy chủ HTTP giả lập và H2. Chạy theo [HARNESS.md](ai-driven/HARNESS.md) mà không cần tài khoản thanh toán.
