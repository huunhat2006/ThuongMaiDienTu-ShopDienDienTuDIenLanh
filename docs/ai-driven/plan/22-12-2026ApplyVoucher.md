# Áp dụng voucher khi thanh toán

**Kế hoạch** · 22-12-2026 · [Đặc tả tương ứng](../spec/22-12-2026ApplyVoucher.md)

## Công việc

- [x] Kiểm tra hiệu lực và tính chiết khấu bằng BigDecimal theo loại mã. [VoucherService.java](../../../backend/src/main/java/com/shopmini/modules/voucher/service/VoucherService.java)
- [x] Hiển thị khoản giảm và tổng sau giảm từ phản hồi, bỏ mã đã áp dụng nếu kiểm tra thất bại. [CheckoutPage.jsx](../../../frontend/src/pages/customer/CheckoutPage.jsx)

## Cách kiểm tra lại

Đơn 2 triệu dùng mã 10% có trần 100.000 đồng phải còn 1,9 triệu. Kiểm tra usedCount trước và sau bước xem trước phải bằng nhau.

Bộ test liên quan · [VoucherServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/voucher/service/VoucherServiceTest.java) · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*VoucherServiceTest" --tests "*CommerceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
