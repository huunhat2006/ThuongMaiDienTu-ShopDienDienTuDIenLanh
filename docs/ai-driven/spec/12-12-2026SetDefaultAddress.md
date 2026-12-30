# Chọn địa chỉ mặc định

**Đặc tả** · 12-12-2026 · FR-AUTH-02

**Tác nhân** · Khách hàng đã đăng nhập

Khách chọn một địa chỉ đã lưu để được chọn sẵn ở lần thanh toán tiếp theo.

## Điểm vào

- `PUT /api/v1/users/me/addresses/{id}/default`

## Tiêu chí nghiệm thu

1. Trong sổ có địa chỉ, luôn chỉ một mục có isDefault bằng true. Chọn lại cùng địa chỉ giữ nguyên kết quả.
2. Chọn id không thuộc tài khoản không được làm mất địa chỉ mặc định hiện tại.

[Kế hoạch thực hiện](../plan/12-12-2026SetDefaultAddress.md) · [Mục lục](../README.md)
