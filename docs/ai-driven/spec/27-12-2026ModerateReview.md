# Ẩn hoặc hiện đánh giá

**Đặc tả** · 27-12-2026 · FR-REV-AI-01 · `BR-06` · `BR-07`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên tra cứu đánh giá tại /admin/reviews và điều chỉnh trường isVisible theo reviewId.

## Điểm vào

- `GET /api/v1/admin/reviews`
- `PATCH /api/v1/admin/reviews/{reviewId}/visibility`

## Tiêu chí nghiệm thu

1. Ẩn đánh giá loại nội dung đó khỏi danh sách công khai, vẫn giữ bản gốc để quản trị viên có thể khôi phục.
2. Khi thay đổi hiển thị, loại bản tổng hợp cũ của sản phẩm và yêu cầu đánh giá lại điều kiện tổng hợp. Không để bình luận ẩn tiếp tục xuất hiện qua nội dung đã lưu.

[Kế hoạch thực hiện](../plan/27-12-2026ModerateReview.md) · [Mục lục](../README.md)
