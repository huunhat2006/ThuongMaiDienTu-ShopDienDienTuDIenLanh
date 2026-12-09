# Hướng dẫn Thanh toán Sandbox (VNPay & MoMo)

## 1. Nguyên tắc bảo mật chữ ký số (BR-11)
- Mọi URL chuyển hướng thanh toán và gói tin Webhook IPN đều được tính và đối chiếu chữ ký bằng `HmacUtils` (`HMAC-SHA512`) với khóa bí mật lưu ở biến môi trường Backend.
- Sai chữ ký -> trả về lỗi từ chối và ghi log cảnh báo an ninh ngay lập tức.

## 2. Xử lý IPN Idempotent
- `PaymentService` kiểm tra trạng thái hiện tại của `payment_transactions` và `orders` trước khi cập nhật. Nếu giao dịch đã ở trạng thái `PAID` / `SUCCESS`, webhook lặp lại chỉ trả mã xác nhận thành công mà không trừ kho hay cập nhật lại.
- Đối chiếu số tiền `amount` từ IPN khớp với `orders.total_amount`.

## 3. Kiểm thử IPN trên môi trường Local
Vì cổng Sandbox VNPay/MoMo cần gọi từ Internet vào `BACKEND_PUBLIC_URL`, khi test local cần expose cổng `8080` qua tunnel (ví dụ `ngrok http 8080`) và cập nhật `BACKEND_PUBLIC_URL` trong `.env`.
