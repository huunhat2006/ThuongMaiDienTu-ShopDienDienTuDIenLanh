# Xóa thương hiệu

**Đặc tả** · 14-12-2026 · FR-PROD-01 · `BR-01` · `TC-01`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên xóa hãng chưa được sử dụng khỏi danh sách chọn thương hiệu.

## Điểm vào

- `DELETE /api/v1/admin/brands/{id}`

## Tiêu chí nghiệm thu

1. Một hãng chưa có sản phẩm có thể bị xóa. Truy vấn quản trị sau đó không còn id này.
2. Nếu đã gắn sản phẩm, API từ chối xóa và giữ nguyên liên kết brand_id của từng sản phẩm.

[Kế hoạch thực hiện](../plan/14-12-2026DeleteBrand.md) · [Mục lục](../README.md)
