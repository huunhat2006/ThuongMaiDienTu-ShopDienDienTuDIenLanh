# Đổi trạng thái hiển thị sản phẩm

**Kế hoạch** · 17-12-2026 · [Đặc tả tương ứng](../spec/17-12-2026ChangeProductStatus.md)

## Công việc

- [x] Gửi trường status theo id khi quản trị viên chọn ẩn hoặc hiển thị. [AdminProductsPage.jsx](../../../frontend/src/pages/admin/AdminProductsPage.jsx) · [adminApi.js](../../../frontend/src/api/adminApi.js)
- [x] Cập nhật cờ hoạt động và cờ nháp, bảo toàn các khóa nội dung còn lại. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java)

## Cách kiểm tra lại

Bật một bản nháp thuộc hãng và danh mục đang hoạt động. Tra cứu theo slug, ẩn lại rồi xác nhận cửa hàng không còn trả sản phẩm.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
