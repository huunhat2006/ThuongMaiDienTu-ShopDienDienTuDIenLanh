# Tra cứu đơn hàng quản trị

**Đặc tả** · 26-12-2026 · FR-ORD-04 · `BR-10`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên dùng status và keyword để tra cứu đơn theo trạng thái, mã đơn hoặc thông tin giao hàng đã lưu.

## Điểm vào

- `GET /api/v1/admin/orders`
- Giao diện /admin/orders

## Tiêu chí nghiệm thu

1. Đơn mới nhất được trình bày trước. ALL bỏ giới hạn trạng thái. Tìm kiếm không phân biệt chữ hoa và chữ thường.
2. Kết hợp từ khóa và trạng thái chỉ trả đơn thỏa cả hai. Không có kết quả thì danh sách rỗng, không giữ các dòng của lần lọc trước.

[Kế hoạch thực hiện](../plan/26-12-2026ListAdminOrders.md) · [Mục lục](../README.md)
