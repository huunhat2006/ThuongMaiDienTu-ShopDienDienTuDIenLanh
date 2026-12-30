# Cấp lại phiên bằng refresh token

**Kế hoạch** · 10-12-2026 · [Đặc tả tương ứng](../spec/10-12-2026RefreshToken.md)

## Công việc

- [x] Kiểm tra chữ ký và hạn dùng rồi đọc loại token và định danh người dùng. [JwtTokenProvider.java](../../../backend/src/main/java/com/shopmini/security/JwtTokenProvider.java)
- [x] Nạp lại tài khoản trong refresh trước khi phát hành cặp token mới. [AuthService.java](../../../backend/src/main/java/com/shopmini/modules/auth/service/AuthService.java)

## Cách kiểm tra lại

Đăng nhập và gọi API hai lần, lần đầu bằng refresh token, lần sau bằng access token. Chỉ lần đầu được cấp lại phiên.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
