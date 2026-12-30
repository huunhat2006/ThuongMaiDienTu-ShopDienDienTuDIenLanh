# Biểu đồ tỷ trọng trạng thái đơn hàng

**Kế hoạch** · 30-12-2026 · [Đặc tả tương ứng](../spec/30-12-2026OrderStatusChart.md)

## Công việc

- [x] Khởi tạo số lượng theo từng giá trị OrderStatus và giữ số 0 ở trạng thái chưa phát sinh. [DashboardStatsService.java](../../../backend/src/main/java/com/shopmini/modules/admin/service/DashboardStatsService.java)
- [x] Ghép nhãn tiếng Việt và màu trạng thái lên PieChart dạng vành khuyên trong ResponsiveContainer. [DashboardCharts.jsx](../../../frontend/src/components/admin/DashboardCharts.jsx) · [StatusBadge.jsx](../../../frontend/src/components/admin/StatusBadge.jsx)

## Cách kiểm tra lại

Chuẩn bị 3 đơn hoàn thành và 1 đơn đang giao. Kiểm tra API đủ 7 nhóm, biểu đồ có 2 lát với tỷ lệ 75% và 25%. Thử kỳ không có đơn.

Bộ test liên quan · [DashboardStatsServiceTest.java](../../../backend/src/test/java/com/shopmini/DashboardStatsServiceTest.java) · [dashboard.test.jsx](../../../frontend/src/test/dashboard.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*DashboardStatsServiceTest"`. Trong `frontend/` chạy `npm run test -- src/test/dashboard.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
