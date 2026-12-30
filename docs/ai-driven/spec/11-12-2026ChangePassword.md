# Đổi mật khẩu

**Đặc tả** · 11-12-2026 · FR-AUTH-02

**Tác nhân** · Khách hàng đã đăng nhập

Chủ tài khoản gửi currentPassword và newPassword qua API để thay mật khẩu.

## Điểm vào

- `PUT /api/v1/users/me/password`

## Tiêu chí nghiệm thu

1. Mật khẩu mới có độ dài 6–100 ký tự và được băm trước khi lưu.
2. Mật khẩu hiện tại không khớp hoặc thiếu trường bắt buộc khiến thao tác thất bại và không đổi mật khẩu đã lưu.

[Kế hoạch thực hiện](../plan/11-12-2026ChangePassword.md) · [Mục lục](../README.md)
