# Thêm SKU vào giỏ hàng

**Đặc tả** · 20-12-2026 · FR-ORD-01 · `BR-03`

**Tác nhân** · Khách hàng đã đăng nhập

Người mua gửi variantId và quantity nguyên từ 1 trở lên. Hệ thống tự tạo giỏ của tài khoản khi cần.

## Điểm vào

- `POST /api/v1/cart/items`

## Tiêu chí nghiệm thu

1. Nếu SKU đã có trong giỏ thì cộng số lượng vào dòng cũ. Lưu giá bán hiện tại để phát hiện thay đổi giá về sau.
2. Từ chối SKU không khả dụng hoặc tổng số lượng mới vượt tồn kho. Không thay đổi số lượng đã lưu khi bị từ chối.

[Kế hoạch thực hiện](../plan/20-12-2026AddCartItem.md) · [Mục lục](../README.md)
