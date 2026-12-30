# Tạo giao dịch MoMo

**Kế hoạch** · 23-12-2026 · [Đặc tả tương ứng](../spec/23-12-2026CreateMomoPayment.md)

## Công việc

- [x] Ký yêu cầu bằng thuật toán được cấu hình, gọi RestClient và đối chiếu định danh phản hồi. [MomoGatewayStrategy.java](../../../backend/src/main/java/com/shopmini/modules/payment/gateway/MomoGatewayStrategy.java)
- [x] Trả paymentUrl cho khách chỉ khi giao dịch đã được tạo hợp lệ và chuyển hướng đến cổng. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java) · [CheckoutPage.jsx](../../../frontend/src/pages/customer/CheckoutPage.jsx)

## Cách kiểm tra lại

Dùng máy chủ giả lập trả payUrl cho đúng yêu cầu rồi thử trả lỗi 500. Kiểm tra lần lỗi không làm giảm kho hoặc tiêu thêm voucher.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
