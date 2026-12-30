# Chuyển trạng thái đơn hàng

**Kế hoạch** · 26-12-2026 · [Đặc tả tương ứng](../spec/26-12-2026UpdateOrderStatus.md)

## Công việc

- [x] Kiểm tra cạnh chuyển hợp lệ dưới khóa đơn, cập nhật thanh toán và hoàn tài nguyên khi cần. [OrderStateMachine.java](../../../backend/src/main/java/com/shopmini/modules/order/statemachine/OrderStateMachine.java) · [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)
- [x] Chỉ đưa ra hành động hợp lệ và đồng bộ đơn đang mở sau khi máy chủ xác nhận. [AdminOrdersPage.jsx](../../../frontend/src/pages/admin/AdminOrdersPage.jsx)

## Cách kiểm tra lại

Chuyển đơn COD qua từng bước đến COMPLETED rồi thử quay lại SHIPPING. Thử xác nhận bằng tay một đơn online đang chờ IPN. Cả hai thao tác sai đều bị từ chối.

Bộ test liên quan · [OrderStateMachineTest.java](../../../backend/src/test/java/com/shopmini/modules/order/statemachine/OrderStateMachineTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*OrderStateMachineTest" --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
