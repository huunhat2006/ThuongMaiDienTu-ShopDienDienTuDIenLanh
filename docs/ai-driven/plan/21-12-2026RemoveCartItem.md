# Xóa một dòng khỏi giỏ hàng

**Kế hoạch** · 21-12-2026 · [Đặc tả tương ứng](../spec/21-12-2026RemoveCartItem.md)

## Công việc

- [x] Kiểm tra quyền sở hữu trước khi xóa và trả về giỏ đã đồng bộ. [CartService.java](../../../backend/src/main/java/com/shopmini/modules/cart/service/CartService.java)
- [x] Nhận kết quả removeCartItemThunk và lọc lại tập id đang chọn. [cartSlice.js](../../../frontend/src/store/cartSlice.js) · [CartPage.jsx](../../../frontend/src/pages/customer/CartPage.jsx)

## Cách kiểm tra lại

Chọn hai SKU rồi xóa một. Kiểm tra tạm tính và tải lại giỏ để chắc chắn chỉ còn SKU thứ hai.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
