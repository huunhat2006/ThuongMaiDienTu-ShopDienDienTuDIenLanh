# Chỉnh sửa địa chỉ nhận hàng

**Đặc tả** · 12-12-2026 · FR-AUTH-02 · `BR-10`

**Tác nhân** · Khách hàng đã đăng nhập

Khách sửa người nhận, số điện thoại hoặc địa chỉ chi tiết của một mục trong sổ địa chỉ.

## Điểm vào

- `PUT /api/v1/users/me/addresses/{id}`

## Tiêu chí nghiệm thu

1. Cập nhật đúng id thuộc tài khoản và trả danh sách sau khi sửa. Đơn cũ giữ nguyên địa chỉ đã chụp lúc đặt.
2. Không cho sửa địa chỉ của người khác. Bỏ chọn mặc định không được làm sổ địa chỉ đang có dữ liệu mất địa chỉ mặc định.

[Kế hoạch thực hiện](../plan/12-12-2026UpdateAddress.md) · [Mục lục](../README.md)
