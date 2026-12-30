# Xóa địa chỉ nhận hàng

**Đặc tả** · 12-12-2026 · FR-AUTH-02 · `BR-10`

**Tác nhân** · Khách hàng đã đăng nhập

Chủ tài khoản loại một mục khỏi sổ địa chỉ mà vẫn giữ thông tin của các đơn đã tạo.

## Điểm vào

- `DELETE /api/v1/users/me/addresses/{id}`

## Tiêu chí nghiệm thu

1. Nếu xóa địa chỉ mặc định và còn địa chỉ khác, mục còn lại có id nhỏ nhất trở thành mặc định.
2. Xóa mục cuối cùng trả danh sách rỗng. Không cho người khác xóa địa chỉ bằng cách đổi id.

[Kế hoạch thực hiện](../plan/12-12-2026DeleteAddress.md) · [Mục lục](../README.md)
