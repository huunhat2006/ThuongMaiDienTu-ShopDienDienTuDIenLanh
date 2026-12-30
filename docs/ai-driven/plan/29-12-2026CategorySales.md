# Biểu đồ cột doanh số theo danh mục

**Kế hoạch** · 29-12-2026 · [Đặc tả tương ứng](../spec/29-12-2026CategorySales.md)

## Công việc

- [x] Nhóm order_items theo danh mục và nối với bảng categories để giữ nhóm chưa bán được hàng. [DashboardStatsService.java](../../../backend/src/main/java/com/shopmini/modules/admin/service/DashboardStatsService.java)
- [x] Dùng BarChart hai trục trong ResponsiveContainer, hiển thị tiền và số sản phẩm theo danh mục. [DashboardCharts.jsx](../../../frontend/src/components/admin/DashboardCharts.jsx)

## Cách kiểm tra lại

Đơn hoàn thành có 2 SKU cùng nhóm, mỗi chiếc 5 triệu và voucher 1 triệu. Cột nhóm ghi 10 triệu, 2 chiếc còn KPI ghi 9 triệu. Dữ liệu mẫu đủ 6 nhóm.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [dashboard.test.jsx](../../../frontend/src/test/dashboard.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`. Trong `frontend/` chạy `npm run test -- src/test/dashboard.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
