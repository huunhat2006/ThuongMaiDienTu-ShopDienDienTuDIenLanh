# Chỉnh sửa thương hiệu

**Đặc tả** · 14-12-2026 · FR-PROD-01

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên sửa tên, logo hoặc trạng thái hoạt động của một hãng mà vẫn giữ quan hệ với các sản phẩm.

## Điểm vào

- `PUT /api/v1/admin/brands/{id}`
- `GET /api/v1/brands`

## Tiêu chí nghiệm thu

1. Lưu thay đổi cho đúng brandId. Khi ẩn thương hiệu, danh sách công khai và kết quả tìm kiếm loại các sản phẩm của hãng đó.
2. Không thể đổi sang slug của hãng khác. Lưu lại slug của chính hãng hiện tại vẫn hợp lệ.

[Kế hoạch thực hiện](../plan/14-12-2026UpdateBrand.md) · [Mục lục](../README.md)
