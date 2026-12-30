# Biểu đồ đường doanh thu và số đơn

**Kế hoạch** · 29-12-2026 · [Đặc tả tương ứng](../spec/29-12-2026RevenueTrend.md)

## Công việc

- [x] Tạo dãy kỳ liên tiếp, tổng hợp đơn theo ngày tạo và cộng doanh thu từng mốc. [DashboardStatsService.java](../../../backend/src/main/java/com/shopmini/modules/admin/service/DashboardStatsService.java)
- [x] Gắn bộ lọc với stats, vẽ LineChart trong ResponsiveContainer và định dạng tooltip tiền Việt cùng số đơn. [AdminDashboardPage.jsx](../../../frontend/src/pages/admin/AdminDashboardPage.jsx) · [DashboardCharts.jsx](../../../frontend/src/components/admin/DashboardCharts.jsx)

## Cách kiểm tra lại

Với một đơn hoàn tất 10 triệu và một đơn hủy cùng ngày, điểm đó hiển thị 2 đơn và 10 triệu. Đổi cả ba kỳ để kiểm tra 7, 30 và 12 điểm. Thử thêm range 1y.

Bộ test liên quan · [DashboardStatsServiceTest.java](../../../backend/src/test/java/com/shopmini/DashboardStatsServiceTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [dashboard.test.jsx](../../../frontend/src/test/dashboard.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*DashboardStatsServiceTest" --tests "*CommerceTest"`. Trong `frontend/` chạy `npm run test -- src/test/dashboard.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
