# Hủy tự động đơn online quá hạn

**Kế hoạch** · 25-12-2026 · [Đặc tả tương ứng](../spec/25-12-2026ExpireOnlineOrder.md)

## Công việc

- [x] Tìm và khóa các đơn chờ quá hạn, áp dụng chuyển trạng thái hợp lệ. [OrderExpirationScheduler.java](../../../backend/src/main/java/com/shopmini/scheduler/OrderExpirationScheduler.java) · [OrderRepository.java](../../../backend/src/main/java/com/shopmini/modules/order/repository/OrderRepository.java)
- [x] Dùng releaseOrderResources để trả lại kho, lượt voucher và đóng các giao dịch còn chờ. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)

## Cách kiểm tra lại

Chuẩn bị đơn chờ 16 phút và đơn chờ 14 phút. Gọi tác vụ hai lần trong profile test. Chỉ đơn đầu bị hủy và số lượng hoàn được tính đúng một lần.

Bộ test liên quan · [OrderExpirationSchedulerTest.java](../../../backend/src/test/java/com/shopmini/scheduler/OrderExpirationSchedulerTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*OrderExpirationSchedulerTest" --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
