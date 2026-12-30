# Xóa danh mục

**Kế hoạch** · 13-12-2026 · [Đặc tả tương ứng](../spec/13-12-2026DeleteCategory.md)

## Công việc

- [x] Đếm sản phẩm và danh mục con trước khi gọi delete. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)
- [x] Hiển thị lỗi từ máy chủ nếu danh mục đang được dùng, chỉ cập nhật danh sách khi xóa thành công. [AdminCatalogPage.jsx](../../../frontend/src/pages/admin/AdminCatalogPage.jsx)

## Cách kiểm tra lại

Thử lần lượt với danh mục rỗng, nhóm có sản phẩm và nhóm có danh mục con. Chỉ trường hợp đầu được xóa.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [AdminCatalogServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/catalog/service/AdminCatalogServiceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest" --tests "*AdminCatalogServiceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
