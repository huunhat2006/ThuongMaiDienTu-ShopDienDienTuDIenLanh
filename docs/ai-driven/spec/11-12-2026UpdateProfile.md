# Cập nhật hồ sơ cá nhân

**Đặc tả** · 11-12-2026 · FR-AUTH-02

**Tác nhân** · Khách hàng đã đăng nhập

Chủ tài khoản xem hồ sơ tại /account?tab=profile và cập nhật fullName, phone.

## Điểm vào

- `GET /api/v1/users/me`
- `PUT /api/v1/users/me`

## Tiêu chí nghiệm thu

1. Họ tên sau khi bỏ khoảng trắng được lưu cho đúng người dùng. Phản hồi chứa thông tin mới để đồng bộ Redux.
2. Họ tên trống hoặc quá 100 ký tự bị từ chối. Việc cập nhật hồ sơ không cấp quyền quản trị.

[Kế hoạch thực hiện](../plan/11-12-2026UpdateProfile.md) · [Mục lục](../README.md)
