# Xem chỉ số tổng quan quản trị

**Kế hoạch** · 29-12-2026 · [Đặc tả tương ứng](../spec/29-12-2026DashboardKpis.md)

## Công việc

- [x] Tái sử dụng truy vấn KPI vận hành và truyền doanh thu đã cộng theo kỳ vào overview. [AdminDashboardService.java](../../../backend/src/main/java/com/shopmini/modules/admin/service/AdminDashboardService.java) · [DashboardStatsService.java](../../../backend/src/main/java/com/shopmini/modules/admin/service/DashboardStatsService.java)
- [x] Hiển thị bốn chỉ số, hai danh sách, khung chờ tải và thao tác tải lại dữ liệu. [AdminDashboardPage.jsx](../../../frontend/src/pages/admin/AdminDashboardPage.jsx) · [KpiCard.jsx](../../../frontend/src/components/admin/KpiCard.jsx)

## Cách kiểm tra lại

Chuẩn bị một đơn hoàn thành ngoài 7 ngày và một SKU còn đúng 5 chiếc. Đổi từ 7d sang 30d, đối chiếu phần doanh thu thay đổi và số SKU sắp hết giữ nguyên.

Bộ test liên quan · [DashboardStatsServiceTest.java](../../../backend/src/test/java/com/shopmini/DashboardStatsServiceTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [dashboard.test.jsx](../../../frontend/src/test/dashboard.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*DashboardStatsServiceTest" --tests "*CommerceTest"`. Trong `frontend/` chạy `npm run test -- src/test/dashboard.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
