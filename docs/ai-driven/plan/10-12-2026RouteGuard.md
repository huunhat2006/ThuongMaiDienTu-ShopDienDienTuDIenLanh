# Kiểm soát quyền truy cập

**Kế hoạch** · 10-12-2026 · [Đặc tả tương ứng](../spec/10-12-2026RouteGuard.md)

## Công việc

- [x] Giữ trang đích và kiểm tra thời hạn token trước khi hiển thị trang được bảo vệ. [ProtectedRoute.jsx](../../../frontend/src/routes/ProtectedRoute.jsx) · [AdminRouteGuard.jsx](../../../frontend/src/routes/AdminRouteGuard.jsx)
- [x] Phân quyền các đường dẫn công khai, cá nhân và quản trị ở Spring Security. [SecurityConfig.java](../../../backend/src/main/java/com/shopmini/config/SecurityConfig.java)

## Cách kiểm tra lại

Mở /checkout khi token đã hết hạn. Sau đó dùng tài khoản ROLE_CUSTOMER thử /admin và gọi API thống kê, đối chiếu trang 403 và mã HTTP.

Bộ test liên quan · [DashboardStatsServiceTest.java](../../../backend/src/test/java/com/shopmini/DashboardStatsServiceTest.java) · [workflows.test.jsx](../../../frontend/src/test/workflows.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*DashboardStatsServiceTest"`. Trong `frontend/` chạy `npm run test -- src/test/workflows.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
