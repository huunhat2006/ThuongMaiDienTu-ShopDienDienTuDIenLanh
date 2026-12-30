# Cập nhật hồ sơ cá nhân

**Kế hoạch** · 11-12-2026 · [Đặc tả tương ứng](../spec/11-12-2026UpdateProfile.md)

## Công việc

- [x] Lấy người dùng theo phiên và cập nhật các trường cho phép trong updateProfile. [UserService.java](../../../backend/src/main/java/com/shopmini/modules/user/service/UserService.java)
- [x] Nạp hồ sơ, gửi thay đổi và cập nhật thông tin đang hiển thị sau khi lưu thành công. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx)

## Cách kiểm tra lại

Sửa họ tên rồi tải lại trang. Gửi tiếp họ tên toàn khoảng trắng và kiểm tra tên đã lưu vẫn còn nguyên.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
