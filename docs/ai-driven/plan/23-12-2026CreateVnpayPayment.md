# Tạo giao dịch VNPay

**Kế hoạch** · 23-12-2026 · [Đặc tả tương ứng](../spec/23-12-2026CreateVnpayPayment.md)

## Công việc

- [x] Sắp xếp và mã hóa tham số, thiết lập thời hạn và ký URL thanh toán. [VnpayGatewayStrategy.java](../../../backend/src/main/java/com/shopmini/modules/payment/gateway/VnpayGatewayStrategy.java)
- [x] Ghi thông tin giao dịch, kiểm tra URL trước khi trả order và paymentUrl cho frontend. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)

## Cách kiểm tra lại

Dùng cấu hình thử để đặt đơn 9.500.000 đồng. Kiểm tra vnp_Amount bằng 950000000 và đơn chưa thanh toán trước khi có IPN.

Bộ test liên quan · [OrderServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/order/service/OrderServiceTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*OrderServiceTest" --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
