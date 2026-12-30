# Làm mới tóm tắt AI theo yêu cầu

**Đặc tả** · 28-12-2026 · FR-REV-AI-02 · `BR-07` · `BR-12` · `TC-07` · `TC-08`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên chọn một sản phẩm từ danh sách đánh giá hoặc danh sách tóm tắt để yêu cầu phân tích ngay. Hai đường dẫn POST là hai cách gọi cùng thao tác.

## Điểm vào

- `GET /api/v1/admin/reviews/summaries`
- `POST /api/v1/admin/reviews/products/{productId}/ai-summary/refresh`
- `POST /api/v1/admin/ai/products/{productId}/summarize-reviews`

## Tiêu chí nghiệm thu

1. Bỏ qua điều kiện phải có thêm 3 nhận xét mới nhưng vẫn cần ít nhất 3 nhận xét hợp lệ. Trả bản tổng hợp mới và thời điểm lastUpdatedAt.
2. Khi chưa đủ dữ liệu, báo điều kiện còn thiếu. Khi dịch vụ lỗi, giao diện phải cho thử lại, không thay thế bản hợp lệ bằng kết quả rỗng.

[Kế hoạch thực hiện](../plan/28-12-2026RefreshReviewSummary.md) · [Mục lục](../README.md)
