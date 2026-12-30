# Tra cứu kết quả thanh toán

**Kế hoạch** · 24-12-2026 · [Đặc tả tương ứng](../spec/24-12-2026PaymentResult.md)

## Công việc

- [x] Đọc mã đơn từ URL, hiển thị trạng thái chờ, lỗi hoặc kết quả đã đối chiếu và hủy bộ hẹn giờ khi rời trang. [PaymentResultPage.jsx](../../../frontend/src/pages/customer/PaymentResultPage.jsx)
- [x] Tra cứu đơn bằng mã đã mã hóa trên URL và kiểm tra đúng người mua. [storefrontApi.js](../../../frontend/src/api/storefrontApi.js) · [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)

## Cách kiểm tra lại

Mở trang trả về có vnp_ResponseCode bằng 00 nhưng API trả PENDING_PAYMENT. Phải hiện trạng thái chờ. Chuyển phản hồi API sang PAID rồi kiểm tra giao diện.

Bộ test liên quan · [workflows.test.jsx](../../../frontend/src/test/workflows.test.jsx)

Trong `frontend/` chạy `npm run test -- src/test/workflows.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
