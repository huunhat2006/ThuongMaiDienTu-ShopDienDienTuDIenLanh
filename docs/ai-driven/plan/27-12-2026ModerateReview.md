# Ẩn hoặc hiện đánh giá

**Kế hoạch** · 27-12-2026 · [Đặc tả tương ứng](../spec/27-12-2026ModerateReview.md)

## Công việc

- [x] Nạp danh sách, gửi trạng thái hiển thị mới và đồng bộ màn hình quản trị. [AdminReviewsPage.jsx](../../../frontend/src/pages/admin/AdminReviewsPage.jsx)
- [x] Cập nhật quyền hiển thị, xóa tóm tắt cũ của đúng sản phẩm và phát sự kiện sau thay đổi. [ReviewService.java](../../../backend/src/main/java/com/shopmini/modules/review/service/ReviewService.java)

## Cách kiểm tra lại

Ẩn một trong ba đánh giá hợp lệ, tải lại trang chi tiết và kiểm tra chỉ còn hai bình luận cùng trạng thái chưa đủ dữ liệu AI. Hiện lại và kiểm tra danh sách phục hồi.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
