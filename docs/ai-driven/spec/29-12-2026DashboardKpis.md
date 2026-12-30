# Xem chỉ số tổng quan quản trị

**Đặc tả** · 29-12-2026 · Dashboard quản trị

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên xem doanh thu, số đơn chờ xử lý, số SKU sắp hết và số đánh giá. Endpoint cũ cung cấp tổng quan toàn thời gian, endpoint stats dùng range mặc định 30d.

## Điểm vào

- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/dashboard/stats`
- Giao diện /admin

## Tiêu chí nghiệm thu

1. Chỉ kpis.totalRevenue đổi theo kỳ. pendingOrdersCount gồm PENDING_PAYMENT, PENDING_CONFIRMATION và CONFIRMED. lowStockCount đếm SKU còn tối đa 5. totalReviewsCount là số đánh giá hiện tại.
2. recentPendingOrders tối đa 6 đơn, lowStockVariants tối đa 8 SKU. Nếu API lỗi, hiển thị nút thử lại. Tài khoản khách hàng không có quyền đọc báo cáo.

[Kế hoạch thực hiện](../plan/29-12-2026DashboardKpis.md) · [Mục lục](../README.md)
