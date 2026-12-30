# Cấp lại phiên bằng refresh token

**Đặc tả** · 10-12-2026 · FR-AUTH-01

**Tác nhân** · Ứng dụng khách có refresh token

Ứng dụng khách gửi trường refreshToken để lấy cặp token mới cùng thông tin tài khoản hiện tại.

## Điểm vào

- `POST /api/v1/auth/refresh`

## Tiêu chí nghiệm thu

1. Chỉ token còn hạn có type bằng refresh, subject hợp lệ và tài khoản còn ACTIVE mới được cấp lại phiên.
2. Dùng access token thay thế hoặc token hết hạn nhận 401. Tài khoản bị khóa nhận 403.

[Kế hoạch thực hiện](../plan/10-12-2026RefreshToken.md) · [Mục lục](../README.md)
