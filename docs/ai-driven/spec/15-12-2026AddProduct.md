# Thêm sản phẩm

**Đặc tả** · 15-12-2026 · FR-PROD-02 · `BR-01` · `BR-08` · `TC-01`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên nhập thông tin chung, categoryId, brandId, thông số, nội dung và danh sách variants để tạo sản phẩm nhiều SKU.

## Điểm vào

- `POST /api/v1/admin/products`
- Giao diện /admin/products/new

## Tiêu chí nghiệm thu

1. Biểu mẫu yêu cầu ít nhất một SKU. Sản phẩm và các biến thể được lưu cùng giao dịch. DRAFT chỉ hiển thị trong khu vực quản trị.
2. Slug trùng, hai mã SKU trùng sau chuẩn hóa hoặc giá bán cao hơn giá gốc đều làm thao tác thất bại. Không để lại sản phẩm lưu dở.

[Kế hoạch thực hiện](../plan/15-12-2026AddProduct.md) · [Mục lục](../README.md)
