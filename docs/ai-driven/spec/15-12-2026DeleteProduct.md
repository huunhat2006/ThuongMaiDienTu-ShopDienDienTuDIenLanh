# Xóa sản phẩm

**Đặc tả** · 15-12-2026 · FR-PROD-02 · `BR-01` · `BR-10`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên dùng API để xóa sản phẩm không còn cần lưu và chưa phát sinh ràng buộc dữ liệu.

## Điểm vào

- `DELETE /api/v1/admin/products/{id}`

## Tiêu chí nghiệm thu

1. Sản phẩm không bị tham chiếu được xóa theo id. Mã sản phẩm không tồn tại trả lỗi 404.
2. Nếu một SKU đã xuất hiện trong order_items thì phải chặn xóa và hướng dẫn ẩn sản phẩm để giữ lịch sử đơn.

[Kế hoạch thực hiện](../plan/15-12-2026DeleteProduct.md) · [Mục lục](../README.md)
