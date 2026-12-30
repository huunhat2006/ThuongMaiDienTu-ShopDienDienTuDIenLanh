# Biểu đồ tỷ trọng trạng thái đơn hàng

**Đặc tả** · 30-12-2026 · Dashboard quản trị

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên xem tỷ trọng đơn theo trạng thái bằng biểu đồ vành khuyên trong kỳ đã chọn.

## Điểm vào

- `GET /api/v1/admin/dashboard/stats`

## Tiêu chí nghiệm thu

1. statuses trả status và count cho đủ PENDING_PAYMENT, PENDING_CONFIRMATION, CONFIRMED, SHIPPING, COMPLETED, CANCELLED và RETURNED. PENDING_CONFIRMATION tương ứng trạng thái PENDING nêu trong đề.
2. Chỉ vẽ lát có số đơn dương. Tooltip hiển thị số lượng và tỷ lệ so với toàn bộ đơn trong kỳ. Tổng bằng 0 thì hiển thị trạng thái trống.

[Kế hoạch thực hiện](../plan/30-12-2026OrderStatusChart.md) · [Mục lục](../README.md)
