# Xem đánh giá sản phẩm

**Kế hoạch** · 19-12-2026 · [Đặc tả tương ứng](../spec/19-12-2026ViewReviews.md)

## Công việc

- [x] Giới hạn danh sách theo productId và trạng thái hiển thị của đánh giá. [ReviewRepository.java](../../../backend/src/main/java/com/shopmini/modules/review/repository/ReviewRepository.java) · [ReviewService.java](../../../backend/src/main/java/com/shopmini/modules/review/service/ReviewService.java)
- [x] Phân trang trên tập đã lọc và chỉ trình bày kết quả AI khi dữ liệu sẵn sàng. [ProductDetailPage.jsx](../../../frontend/src/pages/public/ProductDetailPage.jsx) · [AiReviewSummaryCard.jsx](../../../frontend/src/components/ai/AiReviewSummaryCard.jsx)

## Cách kiểm tra lại

Tạo sáu đánh giá hiển thị và một đánh giá ẩn trên dữ liệu thử. Trang thứ hai có một nhận xét. Đổi bộ lọc sao và kiểm tra trở về trang đầu.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
