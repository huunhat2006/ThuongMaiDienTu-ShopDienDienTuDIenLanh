# Gửi đánh giá sau mua

**Kế hoạch** · 27-12-2026 · [Đặc tả tương ứng](../spec/27-12-2026SubmitReview.md)

## Công việc

- [x] Kiểm tra số sao, nội dung và gửi đúng mã đơn cùng sản phẩm người mua đang chọn. [ReviewModal.jsx](../../../frontend/src/pages/customer/ReviewModal.jsx) · [AccountPage.jsx](../../../frontend/src/pages/customer/AccountPage.jsx)
- [x] Kiểm tra quyền, trạng thái và trùng lặp rồi lưu đánh giá và phát ReviewCreatedEvent. [ReviewService.java](../../../backend/src/main/java/com/shopmini/modules/review/service/ReviewService.java)

## Cách kiểm tra lại

Thử đánh giá trước khi giao xong. Hoàn tất đơn, gửi một nhận xét hợp lệ rồi gửi lại cho cùng sản phẩm. Chỉ lần hợp lệ đầu tiên tạo bản ghi.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [dashboard.test.jsx](../../../frontend/src/test/dashboard.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`. Trong `frontend/` chạy `npm run test -- src/test/dashboard.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
