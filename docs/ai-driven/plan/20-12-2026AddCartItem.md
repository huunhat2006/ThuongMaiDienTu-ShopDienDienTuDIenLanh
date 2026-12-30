# Thêm SKU vào giỏ hàng

**Kế hoạch** · 20-12-2026 · [Đặc tả tương ứng](../spec/20-12-2026AddCartItem.md)

## Công việc

- [x] Tìm giỏ và dòng theo variantId, cộng số lượng trong giới hạn tồn rồi ghi addedPrice. [CartService.java](../../../backend/src/main/java/com/shopmini/modules/cart/service/CartService.java)
- [x] Gửi SKU được chọn, nhận giỏ từ máy chủ và đánh dấu dòng vừa thêm. [ProductDetailPage.jsx](../../../frontend/src/pages/public/ProductDetailPage.jsx) · [cartSlice.js](../../../frontend/src/store/cartSlice.js)

## Cách kiểm tra lại

Với kho 3, thêm cùng SKU lần lượt 1 rồi 2. Giỏ có một dòng số lượng 3. Thêm tiếp 1 phải báo lỗi và vẫn giữ số lượng 3.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
