# Tra cứu sản phẩm quản trị

**Đặc tả** · 17-12-2026 · FR-PROD-02

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên tìm sản phẩm bằng keyword, categoryId, brandId và status để chọn bản ghi cần xử lý.

## Điểm vào

- `GET /api/v1/admin/products`
- Giao diện /admin/products

## Tiêu chí nghiệm thu

1. Tìm theo tên, slug hoặc mã SKU. Mỗi sản phẩm xuất hiện một lần dù nhiều biến thể khớp từ khóa.
2. Bộ lọc DRAFT chỉ lấy bản nháp. HIDDEN loại bản nháp và ACTIVE chỉ lấy sản phẩm đang bật.

[Kế hoạch thực hiện](../plan/17-12-2026ListAdminProducts.md) · [Mục lục](../README.md)
