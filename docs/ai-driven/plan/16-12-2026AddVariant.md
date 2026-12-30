# Thêm biến thể SKU

**Kế hoạch** · 16-12-2026 · [Đặc tả tương ứng](../spec/16-12-2026AddVariant.md)

## Công việc

- [x] Kiểm tra tên, mã, giá và số lượng theo hợp đồng của SKU. [AdminVariantRequest.java](../../../backend/src/main/java/com/shopmini/modules/catalog/dto/AdminVariantRequest.java)
- [x] Xác minh sản phẩm cha, chuẩn hóa mã và kiểm tra trùng trước khi lưu. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java) · [ProductVariantRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductVariantRepository.java)

## Cách kiểm tra lại

Thêm SKU AC-01 giá bán bằng giá gốc. Thử thêm lại ac-01 cho sản phẩm khác và xác nhận chỉ có một mã hợp lệ.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [AdminCatalogServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/catalog/service/AdminCatalogServiceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest" --tests "*AdminCatalogServiceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
