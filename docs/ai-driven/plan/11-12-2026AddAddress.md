# Thêm địa chỉ nhận hàng

**Kế hoạch** · 11-12-2026 · [Đặc tả tương ứng](../spec/11-12-2026AddAddress.md)

## Công việc

- [x] Khóa bản ghi người dùng trước khi đếm địa chỉ, kiểm tra giới hạn rồi lưu địa chỉ mới. [UserService.java](../../../backend/src/main/java/com/shopmini/modules/user/service/UserService.java)
- [x] Cập nhật danh sách từ phản hồi và cho phép dùng địa chỉ mới khi đặt hàng. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx) · [CheckoutPage.jsx](../../../frontend/src/pages/customer/CheckoutPage.jsx)

## Cách kiểm tra lại

Tạo địa chỉ đầu tiên khi bỏ chọn mặc định, thêm đến đủ 5 rồi thử thêm lần nữa. Kiểm tra vẫn đúng 5 địa chỉ và 1 mặc định.

Bộ test liên quan · [UserServiceAddressTest.java](../../../backend/src/test/java/com/shopmini/modules/user/service/UserServiceAddressTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*UserServiceAddressTest" --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
