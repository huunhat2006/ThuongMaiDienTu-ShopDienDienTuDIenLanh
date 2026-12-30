# Cập nhật biến thể SKU

**Kế hoạch** · 16-12-2026 · [Đặc tả tương ứng](../spec/16-12-2026UpdateVariant.md)

## Công việc

- [x] Kiểm tra biến thể và mã trùng ngoài id đang cập nhật trước khi áp dụng thay đổi. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)
- [x] Trả ProductVariantResponse với thuộc tính, giá và kho vừa cập nhật. [ProductMapper.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/ProductMapper.java)

## Cách kiểm tra lại

Đổi giá SKU A của sản phẩm có A và B. B phải giữ giá cũ. Thử lưu giá bán vượt giá gốc và xác nhận A không đổi thêm.

Bộ test liên quan · [AdminCatalogServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/catalog/service/AdminCatalogServiceTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*AdminCatalogServiceTest" --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
