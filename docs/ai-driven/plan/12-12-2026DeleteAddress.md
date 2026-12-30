# Xóa địa chỉ nhận hàng

**Kế hoạch** · 12-12-2026 · [Đặc tả tương ứng](../spec/12-12-2026DeleteAddress.md)

## Công việc

- [x] Xóa theo chủ sở hữu, đồng bộ thay đổi xuống DB rồi chọn địa chỉ thay thế khi cần. [UserService.java](../../../backend/src/main/java/com/shopmini/modules/user/service/UserService.java)
- [x] Hiển thị danh sách và nhãn mặc định từ phản hồi sau khi xóa. [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx)

## Cách kiểm tra lại

Tạo A rồi B, đặt B làm mặc định và xóa B. Kiểm tra A được chọn. Xóa tiếp A và xác nhận sổ trống.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
