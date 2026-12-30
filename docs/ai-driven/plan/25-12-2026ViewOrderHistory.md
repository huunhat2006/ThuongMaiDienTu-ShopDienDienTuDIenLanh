# Xem lịch sử đơn mua

**Kế hoạch** · 25-12-2026 · [Đặc tả tương ứng](../spec/25-12-2026ViewOrderHistory.md)

## Công việc

- [x] Truy vấn theo người mua và nạp chi tiết cùng cờ reviewed của mỗi sản phẩm. [OrderService.java](../../../backend/src/main/java/com/shopmini/modules/order/service/OrderService.java)
- [x] Nhóm các đơn vào sáu thẻ, hiển thị trạng thái và cập nhật danh sách sau thao tác. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx)

## Cách kiểm tra lại

Tạo dữ liệu cho hai tài khoản. Đăng nhập tài khoản đầu và chuyển qua cả sáu thẻ. Xác nhận hai trạng thái giao chung nhóm và không lẫn đơn của tài khoản thứ hai.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
