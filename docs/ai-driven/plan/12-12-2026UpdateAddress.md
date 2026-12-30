# Chỉnh sửa địa chỉ nhận hàng

**Kế hoạch** · 12-12-2026 · [Đặc tả tương ứng](../spec/12-12-2026UpdateAddress.md)

## Công việc

- [x] Tìm theo cả id và userId, xử lý cờ mặc định trong cùng giao dịch với trường người nhận. [UserService.java](../../../backend/src/main/java/com/shopmini/modules/user/service/UserService.java)
- [x] Điền biểu mẫu từ mục được chọn và gửi PUT khi địa chỉ có id. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx) · [storefrontApi.js](../../../frontend/src/api/storefrontApi.js)

## Cách kiểm tra lại

Sửa địa chỉ sau khi tạo đơn thử. Đọc lại sổ địa chỉ và shippingAddressSnapshot của đơn để đối chiếu hai giá trị khác nhau.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
