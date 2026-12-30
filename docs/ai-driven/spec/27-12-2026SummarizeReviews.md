# Tổng hợp đánh giá tự động

**Đặc tả** · 27-12-2026 · FR-REV-AI-02 · `BR-07` · `BR-09` · `BR-12` · `TC-07` · `TC-08`

**Tác nhân** · Tác vụ nền của hệ thống

Tác vụ nền phân tích nhận xét đang hiển thị có ít nhất 5 ký tự sau khi bỏ khoảng trắng. Gửi tối đa 100 nhận xét hợp lệ mới nhất cho Gemini.

## Điểm vào

- Sự kiện ReviewCreatedEvent sau khi giao dịch lưu đánh giá thành công

## Tiêu chí nghiệm thu

1. Chạy lần đầu khi đủ 3 nhận xét hợp lệ, sau đó khi có thêm ít nhất 3 so với số đã ghi nhận. Lưu ưu, nhược điểm và tỷ lệ tích cực, trung lập, tiêu cực có tổng bằng 100%.
2. Không lưu kết quả nếu tập nhận xét thay đổi trong lúc chờ. Lỗi Gemini không làm mất đánh giá đã ghi hoặc ghi đè bản tổng hợp hợp lệ bằng dữ liệu lỗi.

[Kế hoạch thực hiện](../plan/27-12-2026SummarizeReviews.md) · [Mục lục](../README.md)
