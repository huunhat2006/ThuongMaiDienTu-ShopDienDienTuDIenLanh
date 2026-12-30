# Gửi đánh giá sau mua

**Đặc tả** · 27-12-2026 · FR-REV-AI-01 · `BR-06` · `BR-07` · `TC-07`

**Tác nhân** · Khách hàng đã đăng nhập

Người mua gửi orderCode, productId, rating và comment từ lịch sử mua hàng. Nếu dùng đường dẫn theo sản phẩm, productId được lấy từ URL.

## Điểm vào

- `POST /api/v1/reviews`
- `POST /api/v1/products/{productId}/reviews`

## Tiêu chí nghiệm thu

1. Chỉ chủ đơn COMPLETED có sản phẩm tương ứng mới được gửi đánh giá từ 1 đến 5 sao. Mỗi bộ người mua, đơn, sản phẩm chỉ được ghi một lần. Thành công trả 201.
2. Từ chối đánh giá lặp hoặc sản phẩm ngoài đơn. Biểu mẫu yêu cầu nhận xét từ 5 đến 2.000 ký tự. Lưu đánh giá không phải chờ Gemini.

[Kế hoạch thực hiện](../plan/27-12-2026SubmitReview.md) · [Mục lục](../README.md)
