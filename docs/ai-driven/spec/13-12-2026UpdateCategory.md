# Chỉnh sửa danh mục

**Đặc tả** · 13-12-2026 · FR-PROD-01

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên đổi tên, slug, danh mục cha hoặc trạng thái hiển thị của danh mục hiện có.

## Điểm vào

- `PUT /api/v1/admin/categories/{id}`
- `GET /api/v1/categories`

## Tiêu chí nghiệm thu

1. Lưu thay đổi trên đúng id. Danh mục bị ẩn vẫn xuất hiện trong quản trị và biến mất khỏi danh sách công khai.
2. Không cho dùng chính id đang sửa làm parentId hoặc dùng slug thuộc danh mục khác.

[Kế hoạch thực hiện](../plan/13-12-2026UpdateCategory.md) · [Mục lục](../README.md)
