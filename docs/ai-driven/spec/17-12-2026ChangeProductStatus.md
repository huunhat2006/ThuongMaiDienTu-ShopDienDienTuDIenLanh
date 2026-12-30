# Đổi trạng thái hiển thị sản phẩm

**Đặc tả** · 17-12-2026 · FR-PROD-02 · `BR-08`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên chuyển sản phẩm giữa DRAFT, HIDDEN và ACTIVE mà không cần xóa dữ liệu.

## Điểm vào

- `PATCH /api/v1/admin/products/{id}/status`

## Tiêu chí nghiệm thu

1. ACTIVE bật is_active. DRAFT tắt is_active và đánh dấu draft trong content_json. HIDDEN tắt cả hai cờ.
2. Không hiển thị bản nháp hoặc sản phẩm bị ẩn tại cửa hàng. Đổi trạng thái không được ghi đè ảnh và nội dung đã lưu.

[Kế hoạch thực hiện](../plan/17-12-2026ChangeProductStatus.md) · [Mục lục](../README.md)
