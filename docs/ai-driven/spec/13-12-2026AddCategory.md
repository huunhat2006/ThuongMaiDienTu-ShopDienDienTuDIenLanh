# Thêm danh mục

**Đặc tả** · 13-12-2026 · FR-PROD-01

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên tạo nhóm sản phẩm tại /admin/catalog bằng tên, slug, parentId và isActive.

## Điểm vào

- `POST /api/v1/admin/categories`
- `GET /api/v1/admin/categories`

## Tiêu chí nghiệm thu

1. Tên được cắt khoảng trắng. Nếu bỏ trống slug, hệ thống sinh từ tên. Danh mục mới mặc định hoạt động và có số sản phẩm bằng 0.
2. Tên trống bị từ chối. Slug đã tồn tại trả 409 và không tạo thêm dòng trong categories.

[Kế hoạch thực hiện](../plan/13-12-2026AddCategory.md) · [Mục lục](../README.md)
