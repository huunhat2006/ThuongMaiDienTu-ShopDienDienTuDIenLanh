# Tra cứu sản phẩm quản trị

**Kế hoạch** · 17-12-2026 · [Đặc tả tương ứng](../spec/17-12-2026ListAdminProducts.md)

## Công việc

- [x] Phân biệt cờ draft trong content_json khi lọc các sản phẩm không hoạt động. [ProductSearchRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductSearchRepository.java)
- [x] Truy vấn theo bộ lọc và nạp danh sách biến thể ứng với từng kết quả. [AdminProductsPage.jsx](../../../frontend/src/pages/admin/AdminProductsPage.jsx) · [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)

## Cách kiểm tra lại

Tạo một sản phẩm DRAFT và một sản phẩm HIDDEN. Đổi bộ lọc giữa hai trạng thái, sau đó tìm bằng SKU của một trong hai.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
