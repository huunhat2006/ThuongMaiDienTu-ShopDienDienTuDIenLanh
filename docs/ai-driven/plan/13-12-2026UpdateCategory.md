# Chỉnh sửa danh mục

**Kế hoạch** · 13-12-2026 · [Đặc tả tương ứng](../spec/13-12-2026UpdateCategory.md)

## Công việc

- [x] Nạp dữ liệu hiện có khi chỉnh sửa và dùng cùng API cập nhật cho thao tác ẩn hoặc hiện. [AdminCatalogPage.jsx](../../../frontend/src/pages/admin/AdminCatalogPage.jsx)
- [x] Kiểm tra danh mục cha và tính duy nhất của slug ngoài bản ghi đang sửa. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java) · [CategoryRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/CategoryRepository.java)

## Cách kiểm tra lại

Ẩn một danh mục thử rồi so sánh danh sách quản trị với GET /categories. Đặt parentId bằng id hiện tại và kiểm tra yêu cầu bị từ chối.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
