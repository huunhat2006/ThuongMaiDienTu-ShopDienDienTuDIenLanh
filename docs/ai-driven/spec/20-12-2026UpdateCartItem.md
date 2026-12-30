# Đổi số lượng trong giỏ

**Đặc tả** · 20-12-2026 · FR-ORD-01 · `BR-03`

**Tác nhân** · Khách hàng đã đăng nhập

Khách gửi quantity mới cho id dòng giỏ hàng của mình. Đây là số lượng cuối cùng trên dòng.

## Điểm vào

- `PUT /api/v1/cart/items/{id}`

## Tiêu chí nghiệm thu

1. Số lượng hợp lệ thay thế giá trị cũ, cập nhật giá tham chiếu theo SKU hiện tại và tính lại tạm tính của các dòng được chọn.
2. Không chấp nhận số lượng dưới 1, vượt tồn kho hoặc dòng của tài khoản khác. Sản phẩm ngừng kinh doanh không được tăng số lượng.

[Kế hoạch thực hiện](../plan/20-12-2026UpdateCartItem.md) · [Mục lục](../README.md)
