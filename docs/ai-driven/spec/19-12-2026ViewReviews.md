# Xem đánh giá sản phẩm

**Đặc tả** · 19-12-2026 · FR-REV-AI-01 · `BR-06` · `BR-07`

**Tác nhân** · Mọi người xem cửa hàng

Người mua xem nội dung đánh giá, số sao và tên biến thể đã mua. Khi có bản tổng hợp AI, trang hiển thị ưu điểm, nhược điểm và tỷ lệ cảm xúc.

## Điểm vào

- `GET /api/v1/products/{productId}/reviews`
- `GET /api/v1/products/{slug}`

## Tiêu chí nghiệm thu

1. Chỉ bình luận đang hiển thị được đưa ra công khai. Trang chi tiết lọc theo sao và phân trang từng nhóm 5 nhận xét.
2. Chưa có bản tổng hợp hợp lệ thì không hiển thị tỷ lệ cảm xúc giả. Người mua vẫn đọc được các bình luận gốc.

[Kế hoạch thực hiện](../plan/19-12-2026ViewReviews.md) · [Mục lục](../README.md)
