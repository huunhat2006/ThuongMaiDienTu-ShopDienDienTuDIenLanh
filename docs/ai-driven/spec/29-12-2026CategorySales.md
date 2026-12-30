# Biểu đồ cột doanh số theo danh mục

**Đặc tả** · 29-12-2026 · Dashboard quản trị · `BR-10`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên so sánh số sản phẩm bán ra và doanh thu giữa các danh mục trong kỳ đang chọn.

## Điểm vào

- `GET /api/v1/admin/dashboard/stats`

## Tiêu chí nghiệm thu

1. categories chứa name, revenue, quantity. Với đơn COMPLETED, mỗi dòng đóng góp unit_price nhân quantity theo giá lúc đặt, trước voucher. Nhóm theo danh mục hiện tại của sản phẩm.
2. Giữ cả danh mục chưa có doanh số với giá trị 0. Tổng các cột có thể cao hơn KPI doanh thu do voucher cấp đơn. Không tính đơn hủy hoặc trả lại.

[Kế hoạch thực hiện](../plan/29-12-2026CategorySales.md) · [Mục lục](../README.md)
