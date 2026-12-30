# Kiểm soát quyền truy cập

**Đặc tả** · 10-12-2026 · FR-AUTH-01

**Tác nhân** · Mọi người truy cập ứng dụng

Người truy cập được điều hướng theo phiên và vai trò. Backend quyết định quyền đối với dữ liệu quản trị.

## Điểm vào

- Giao diện /cart, /checkout, /account, /admin
- `GET /api/v1/admin/dashboard/stats`

## Tiêu chí nghiệm thu

1. Khách chưa có phiên hoặc phiên hết hạn được đưa tới /login. Người dùng có phiên hợp lệ nhưng thiếu quyền quản trị được đưa tới /403.
2. Gọi thẳng API quản trị bằng tài khoản khách hàng nhận 403. Ẩn nút trên giao diện không thay thế kiểm tra quyền phía máy chủ.

[Kế hoạch thực hiện](../plan/10-12-2026RouteGuard.md) · [Mục lục](../README.md)
