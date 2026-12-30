# Biểu đồ tỷ trọng cảm xúc AI

**Đặc tả** · 30-12-2026 · Dashboard quản trị · `BR-07`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên chọn Xem cảm xúc AI để so sánh số bản tóm tắt sản phẩm tích cực, trung lập và tiêu cực được cập nhật trong kỳ.

## Điểm vào

- `GET /api/v1/admin/dashboard/stats`

## Tiêu chí nghiệm thu

1. sentiments trả sentiment và count theo last_updated_at của product_review_summaries. Mỗi bản tổng hợp tính một lần, bất kể có bao nhiêu bình luận gốc.
2. Rất tích cực và tích cực vào POSITIVE, hỗn hợp vào NEUTRAL, tiêu cực vào NEGATIVE. Kỳ không có tóm tắt thì hiển thị trạng thái trống và vẫn chuyển về biểu đồ đơn hàng được.

[Kế hoạch thực hiện](../plan/30-12-2026SentimentChart.md) · [Mục lục](../README.md)
