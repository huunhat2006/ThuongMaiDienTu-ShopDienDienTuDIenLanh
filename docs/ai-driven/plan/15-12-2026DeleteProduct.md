# Xóa sản phẩm

**Kế hoạch** · 15-12-2026 · [Đặc tả tương ứng](../spec/15-12-2026DeleteProduct.md)

## Công việc

- [x] Chuyển id trên đường dẫn đến thao tác xóa của quản trị viên. [AdminCatalogController.java](../../../backend/src/main/java/com/shopmini/modules/catalog/controller/AdminCatalogController.java)
- [x] Kiểm tra từng SKU có thuộc đơn hàng trước khi xóa sản phẩm. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java) · [ProductVariantRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductVariantRepository.java)

## Cách kiểm tra lại

Dùng sản phẩm thử chưa có liên kết và một sản phẩm đã có đơn. Xác nhận sản phẩm thứ hai vẫn tra được và thông tin chi tiết đơn không đổi.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
