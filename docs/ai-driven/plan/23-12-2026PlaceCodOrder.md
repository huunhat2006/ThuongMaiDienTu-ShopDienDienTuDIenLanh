# Đặt hàng thanh toán khi nhận

**Kế hoạch** · 23-12-2026 · [Đặc tả tương ứng](../spec/23-12-2026PlaceCodOrder.md)

## Công việc

- [x] Tính lại tiền, kiểm tra giá, trừ kho có điều kiện và lưu orders cùng order_items. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)
- [x] Loại các SKU đã mua khỏi giỏ và chuyển sang kết quả COD theo mã đơn được trả về. [CartService.java](../../../backend/src/main/java/com/shopmini/modules/cart/service/CartService.java) · [CheckoutPage.jsx](../../../frontend/src/pages/customer/CheckoutPage.jsx)

## Cách kiểm tra lại

Đặt 2 sản phẩm từ kho 5 với một voucher. Kiểm tra kho còn 3, mã tăng một lượt và giá trong đơn giữ nguyên sau khi sửa SKU. Lặp với mã hết hạn để kiểm tra rollback.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [OrderServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/order/service/OrderServiceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest" --tests "*OrderServiceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
