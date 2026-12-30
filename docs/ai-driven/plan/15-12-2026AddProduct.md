# Thêm sản phẩm

**Kế hoạch** · 15-12-2026 · [Đặc tả tương ứng](../spec/15-12-2026AddProduct.md)

## Công việc

- [x] Kiểm tra dữ liệu, chuyển thuộc tính thành JSON và gửi danh sách biến thể cùng sản phẩm. [AdminProductFormPage.jsx](../../../frontend/src/pages/admin/AdminProductFormPage.jsx) · [VariantTableEditor.jsx](../../../frontend/src/components/admin/VariantTableEditor.jsx)
- [x] Kiểm tra danh mục và thương hiệu, lưu sản phẩm rồi đồng bộ SKU trong createProduct. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)

## Cách kiểm tra lại

Tạo nháp gồm hai SKU, đọc lại theo id rồi thử thêm sản phẩm khác có một SKU trùng. Kiểm tra không có bản ghi mới sau lần lỗi.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [AdminCatalogServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/catalog/service/AdminCatalogServiceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest" --tests "*AdminCatalogServiceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
