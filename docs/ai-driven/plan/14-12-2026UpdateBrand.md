# Chỉnh sửa thương hiệu

**Kế hoạch** · 14-12-2026 · [Đặc tả tương ứng](../spec/14-12-2026UpdateBrand.md)

## Công việc

- [x] Kiểm tra trùng slug theo id khác và cập nhật các trường của thương hiệu. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)
- [x] Điều khiển trạng thái hiển thị và giới hạn tìm kiếm theo hãng đang hoạt động. [AdminCatalogPage.jsx](../../../frontend/src/pages/admin/AdminCatalogPage.jsx) · [ProductSearchRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductSearchRepository.java)

## Cách kiểm tra lại

Ẩn một hãng đang có sản phẩm thử. Gọi GET /brands và lọc theo id của hãng rồi bật lại để kiểm tra kết quả.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
