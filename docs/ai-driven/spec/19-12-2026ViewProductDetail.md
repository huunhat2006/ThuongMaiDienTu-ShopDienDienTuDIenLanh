# Xem chi tiết sản phẩm

**Đặc tả** · 19-12-2026 · FR-PROD-03 · `BR-02` · `BR-09`

**Tác nhân** · Mọi người xem cửa hàng

Người mua mở một sản phẩm theo slug để xem ảnh, thông số, bảo hành, mô tả, giá, biến thể và đánh giá.

## Điểm vào

- `GET /api/v1/products/{slug}`
- Giao diện /products/{slug}

## Tiêu chí nghiệm thu

1. Phản hồi gồm product, aiReviewSummary và reviews. Chi tiết trả đầy đủ SKU của sản phẩm để đổi lựa chọn kể cả khi đến từ danh sách đã lọc.
2. Sản phẩm, thương hiệu hoặc danh mục bị ẩn khiến API trả 404. Mô tả HTML phải được làm sạch trước khi hiển thị.

[Kế hoạch thực hiện](../plan/19-12-2026ViewProductDetail.md) · [Mục lục](../README.md)
