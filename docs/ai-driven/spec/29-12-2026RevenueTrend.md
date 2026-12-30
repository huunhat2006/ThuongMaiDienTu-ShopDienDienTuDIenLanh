# Biểu đồ đường doanh thu và số đơn

**Đặc tả** · 29-12-2026 · Dashboard quản trị · `BR-10`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên chọn 7 ngày, 30 ngày hoặc 12 tháng để so sánh doanh thu và lượng đơn trên hai trục trong cùng biểu đồ.

## Điểm vào

- `GET /api/v1/admin/dashboard/stats?range=7d`
- `GET /api/v1/admin/dashboard/stats?range=30d`
- `GET /api/v1/admin/dashboard/stats?range=12m`

## Tiêu chí nghiệm thu

1. trend trả các điểm period, revenue và orders theo ngày tạo đơn ở múi giờ Việt Nam, gồm cả ngày hoặc tháng hiện tại. Đếm mọi đơn, chỉ cộng tổng tiền sau giảm của đơn COMPLETED.
2. Bù mốc trống bằng 0. Giá trị range lạ trả 400. Nếu cả kỳ không có đơn, hiển thị trạng thái trống. Phản hồi của kỳ cũ không được ghi đè kỳ vừa chọn.

[Kế hoạch thực hiện](../plan/29-12-2026RevenueTrend.md) · [Mục lục](../README.md)
