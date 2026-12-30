# Xem chi tiết sản phẩm

**Kế hoạch** · 19-12-2026 · [Đặc tả tương ứng](../spec/19-12-2026ViewProductDetail.md)

## Công việc

- [x] Nạp các biến thể, thông tin tổng hợp và bình luận công khai của sản phẩm theo slug. [CatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/CatalogService.java) · [ProductMapper.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/ProductMapper.java)
- [x] Hiển thị bộ ảnh, thông số và mô tả đã qua DOMPurify, cung cấp đường quay lại khi tải lỗi. [ProductDetailPage.jsx](../../../frontend/src/pages/public/ProductDetailPage.jsx) · [sanitizeHtml.js](../../../frontend/src/utils/sanitizeHtml.js)

## Cách kiểm tra lại

Vào từ danh sách lọc còn một SKU, kiểm tra trang chi tiết vẫn đưa ra đủ lựa chọn. Ẩn sản phẩm thử rồi tải lại đường dẫn cũ.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
