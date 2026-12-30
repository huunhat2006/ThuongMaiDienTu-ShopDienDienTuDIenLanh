# Khách hàng hủy đơn

**Kế hoạch** · 26-12-2026 · [Đặc tả tương ứng](../spec/26-12-2026CancelOrder.md)

## Công việc

- [x] Hiển thị thao tác phù hợp, yêu cầu xác nhận và tải lại danh sách sau khi hủy. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx)
- [x] Khóa bản ghi, đối chiếu chủ đơn và trạng thái trước khi gọi releaseOrderResources. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java) · [OrderStateMachine.java](../../../backend/src/main/java/com/shopmini/modules/order/statemachine/OrderStateMachine.java)

## Cách kiểm tra lại

Hủy đơn COD đang chờ xác nhận và kiểm tra kho. Gửi yêu cầu hủy lần nữa, sau đó thử hủy đơn CONFIRMED. Kho không tăng thêm.

Bộ test liên quan · [OrderStateMachineTest.java](../../../backend/src/test/java/com/shopmini/modules/order/statemachine/OrderStateMachineTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*OrderStateMachineTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
