# Chỉnh sửa sản phẩm

**Đặc tả** · 15-12-2026 · FR-PROD-02 · `BR-01` · `BR-09`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên mở /admin/products/{id}/edit để sửa tên, thông số, ảnh, nội dung và các biến thể của sản phẩm.

## Điểm vào

- `GET /api/v1/admin/products/{id}`
- `PUT /api/v1/admin/products/{id}`

## Tiêu chí nghiệm thu

1. Đọc lại đúng SKU theo id. specs_json lưu thông số, content_json giữ ảnh, điểm nổi bật, thẻ gợi ý, đối tượng sử dụng và cờ nháp.
2. Loại thẻ HTML không cho phép trong mô tả. Từ chối đường dẫn ảnh sai định dạng hoặc slug của sản phẩm khác.

[Kế hoạch thực hiện](../plan/15-12-2026UpdateProduct.md) · [Mục lục](../README.md)
