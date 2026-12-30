# Xóa thương hiệu

**Kế hoạch** · 14-12-2026 · [Đặc tả tương ứng](../spec/14-12-2026DeleteBrand.md)

## Công việc

- [x] Kiểm tra số sản phẩm theo brandId trước khi xóa bản ghi brands. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java) · [ProductRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductRepository.java)
- [x] Gửi đúng id thương hiệu và thông báo nguyên nhân nếu thao tác bị chặn. [AdminCatalogPage.jsx](../../../frontend/src/pages/admin/AdminCatalogPage.jsx)

## Cách kiểm tra lại

Trên DB thử, xóa hãng rỗng rồi thử xóa hãng đã gắn một sản phẩm. Đọc lại sản phẩm để kiểm tra brandId chưa đổi.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
