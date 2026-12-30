# Chỉnh sửa sản phẩm

**Kế hoạch** · 15-12-2026 · [Đặc tả tương ứng](../spec/15-12-2026UpdateProduct.md)

## Công việc

- [x] Khôi phục các trường từ sản phẩm đã lưu và chuyển dữ liệu thông số về đúng định dạng trước khi gửi. [AdminProductFormPage.jsx](../../../frontend/src/pages/admin/AdminProductFormPage.jsx) · [DynamicSpecsEditor.jsx](../../../frontend/src/components/admin/DynamicSpecsEditor.jsx)
- [x] Làm sạch mô tả, kiểm tra URL ảnh và lưu lại nội dung cùng danh sách SKU. [AdminCatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/AdminCatalogService.java) · [HtmlSanitizerUtils.java](../../../backend/src/main/java/com/shopmini/common/util/HtmlSanitizerUtils.java)

## Cách kiểm tra lại

Sửa ảnh và thông số Inverter, thêm thẻ script vào mô tả thử. Mở lại trang chỉnh sửa để xác nhận dữ liệu hợp lệ còn đủ và script đã bị loại.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
