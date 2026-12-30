# Xóa danh mục

**Đặc tả** · 13-12-2026 · FR-PROD-01 · `BR-01` · `TC-01`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên dọn danh mục không còn được sử dụng trong cây ngành hàng.

## Điểm vào

- `DELETE /api/v1/admin/categories/{id}`

## Tiêu chí nghiệm thu

1. Chỉ xóa khi danh mục tồn tại, không có sản phẩm liên kết và không có danh mục con.
2. Khi còn liên kết, API trả lỗi 400 và giữ nguyên dữ liệu. Có thể chuyển danh mục sang trạng thái ẩn.

[Kế hoạch thực hiện](../plan/13-12-2026DeleteCategory.md) · [Mục lục](../README.md)
