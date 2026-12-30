# Xóa biến thể SKU

**Kế hoạch** · 16-12-2026 · [Đặc tả tương ứng](../spec/16-12-2026DeleteVariant.md)

## Công việc

- [x] Đếm các dòng đơn hàng và dòng giỏ hàng theo variantId. [ProductVariantRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductVariantRepository.java)
- [x] Kiểm tra cả hai loại liên kết trước khi gọi deleteVariant để xóa SKU. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)

## Cách kiểm tra lại

Thử xóa SKU đang trong giỏ, SKU đã được đặt và SKU tự do. Chỉ SKU tự do biến mất khi đọc lại sản phẩm.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
