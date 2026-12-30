# Xóa một dòng khỏi giỏ hàng

**Đặc tả** · 21-12-2026 · FR-ORD-01 · `BR-03`

**Tác nhân** · Khách hàng đã đăng nhập

Người mua loại một dòng khỏi giỏ bằng id dòng giỏ hàng, độc lập với id sản phẩm và id SKU.

## Điểm vào

- `DELETE /api/v1/cart/items/{id}`

## Tiêu chí nghiệm thu

1. Sau khi xóa, API trả giỏ mới và Redux loại id đã xóa khỏi selectedIds. Tổng tiền chỉ tính các mục còn lại.
2. Nếu dòng không tồn tại hoặc nằm trong giỏ người khác thì từ chối thao tác. Các dòng khác không bị ảnh hưởng.

[Kế hoạch thực hiện](../plan/21-12-2026RemoveCartItem.md) · [Mục lục](../README.md)
