# Thêm danh mục

**Kế hoạch** · 13-12-2026 · [Đặc tả tương ứng](../spec/13-12-2026AddCategory.md)

## Công việc

- [x] Gửi dữ liệu thêm danh mục từ đúng thẻ quản trị và tải lại danh sách khi lưu xong. [AdminCatalogPage.jsx](../../../frontend/src/pages/admin/AdminCatalogPage.jsx)
- [x] Chuẩn hóa tên và slug, kiểm tra trùng rồi lưu quan hệ với danh mục cha nếu có. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)

## Cách kiểm tra lại

Thêm nhóm tên Máy lọc khí với slug may-loc-khi trên DB thử. Dùng lại slug cho tên khác và kiểm tra chỉ còn một bản ghi.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
