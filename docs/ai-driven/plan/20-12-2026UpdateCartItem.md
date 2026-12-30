# Đổi số lượng trong giỏ

**Kế hoạch** · 20-12-2026 · [Đặc tả tương ứng](../spec/20-12-2026UpdateCartItem.md)

## Công việc

- [x] Tìm dòng theo id và chủ giỏ, kiểm tra kho rồi cập nhật số lượng. [CartService.java](../../../backend/src/main/java/com/shopmini/modules/cart/service/CartService.java) · [CartItemRepository.java](../../../backend/src/main/java/com/shopmini/modules/cart/repository/CartItemRepository.java)
- [x] Điều khiển nút tăng giảm và báo lỗi khi máy chủ từ chối thay đổi. [CartItemRow.jsx](../../../frontend/src/components/cart/CartItemRow.jsx) · [CartPage.jsx](../../../frontend/src/pages/customer/CartPage.jsx)

## Cách kiểm tra lại

Với kho 4, sửa dòng từ 2 lên 3 rồi thử gửi 5. GET /cart phải trả 3 và tạm tính bằng 3 lần đơn giá.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
