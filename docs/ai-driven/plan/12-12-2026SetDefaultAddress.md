# Chọn địa chỉ mặc định

**Kế hoạch** · 12-12-2026 · [Đặc tả tương ứng](../spec/12-12-2026SetDefaultAddress.md)

## Công việc

- [x] Kiểm tra chủ sở hữu, bỏ cờ mặc định cũ và đặt cờ mới trong giao dịch được khóa theo người dùng. [UserAddressRepository.java](../../../backend/src/main/java/com/shopmini/modules/user/repository/UserAddressRepository.java) · [UserService.java](../../../backend/src/main/java/com/shopmini/modules/user/service/UserService.java)
- [x] Cập nhật nhãn mặc định và ưu tiên địa chỉ này khi tải màn hình thanh toán. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx) · [CheckoutPage.jsx](../../../frontend/src/pages/customer/CheckoutPage.jsx)

## Cách kiểm tra lại

Có hai địa chỉ A, B. Chọn B hai lần, mở checkout và xác nhận chỉ B được chọn sẵn.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
