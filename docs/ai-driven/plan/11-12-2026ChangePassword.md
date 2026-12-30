# Đổi mật khẩu

**Kế hoạch** · 11-12-2026 · [Đặc tả tương ứng](../spec/11-12-2026ChangePassword.md)

## Công việc

- [x] Kiểm tra hai trường bắt buộc và giới hạn độ dài mật khẩu mới. [ChangePasswordRequest.java](../../../backend/src/main/java/com/shopmini/modules/user/dto/ChangePasswordRequest.java)
- [x] Xác minh mật khẩu hiện tại bằng bộ mã hóa trước khi thay passwordHash. [UserService.java](../../../backend/src/main/java/com/shopmini/modules/user/service/UserService.java)

## Cách kiểm tra lại

Trên tài khoản thử, đổi với mật khẩu hiện tại sai rồi đúng. Sau lần thành công, chỉ mật khẩu mới đăng nhập được.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
