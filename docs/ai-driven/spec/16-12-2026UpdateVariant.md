# Cập nhật biến thể SKU

**Đặc tả** · 16-12-2026 · FR-PROD-02 · `BR-01` · `BR-03` · `TC-01`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên điều chỉnh tên, mã, giá, tồn kho hoặc thuộc tính của một biến thể đã có.

## Điểm vào

- `PUT /api/v1/admin/variants/{id}`

## Tiêu chí nghiệm thu

1. Cho phép giữ nguyên mã của biến thể đang sửa. Sau khi lưu, truy vấn sản phẩm trả giá và kho mới của đúng SKU.
2. Không dùng mã đã thuộc SKU khác. Giá bán phải nằm trong khoảng từ 0 đến giá gốc và kho không được âm.

[Kế hoạch thực hiện](../plan/16-12-2026UpdateVariant.md) · [Mục lục](../README.md)
