# Tra cứu đơn hàng quản trị

**Kế hoạch** · 26-12-2026 · [Đặc tả tương ứng](../spec/26-12-2026ListAdminOrders.md)

## Công việc

- [x] Lọc trạng thái và tìm trong mã đơn cùng shippingAddressSnapshot trước khi trả chi tiết. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)
- [x] Đồng bộ thẻ trạng thái, từ khóa và cửa sổ chi tiết của đơn được chọn. [AdminOrdersPage.jsx](../../../frontend/src/pages/admin/AdminOrdersPage.jsx)

## Cách kiểm tra lại

Tìm hai đơn có cùng tên người nhận nhưng khác trạng thái. Chọn một trạng thái và kiểm tra chỉ đơn phù hợp còn hiển thị.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
