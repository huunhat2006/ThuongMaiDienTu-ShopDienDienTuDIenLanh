# Xem chi tiết đơn mua

**Kế hoạch** · 25-12-2026 · [Đặc tả tương ứng](../spec/25-12-2026ViewOrderDetail.md)

## Công việc

- [x] Xác định đơn, kiểm tra quyền sở hữu và nạp các dòng đơn hàng. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)
- [x] Trả các trường đã chụp cùng thông tin trạng thái và quyền đánh giá theo người mua. [OrderResponse.java](../../../backend/src/main/java/com/shopmini/modules/order/dto/OrderResponse.java) · [OrderItemResponse.java](../../../backend/src/main/java/com/shopmini/modules/order/dto/OrderItemResponse.java)

## Cách kiểm tra lại

Đặt đơn thử, đổi tên SKU và địa chỉ trong hồ sơ rồi truy vấn lại đơn bằng mã. Đối chiếu dữ liệu ban đầu và thử truy vấn từ tài khoản thứ hai.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
