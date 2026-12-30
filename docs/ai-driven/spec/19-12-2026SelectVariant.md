# Chọn biến thể sản phẩm

**Đặc tả** · 19-12-2026 · FR-PROD-02 · `BR-01` · `TC-01`

**Tác nhân** · Mọi người xem cửa hàng

Người mua chọn SKU để xem giá bán, giá gốc, tồn kho và thuộc tính tương ứng trước khi mua.

## Điểm vào

- Giao diện /products/{slug}?variantId={id}
- `GET /api/v1/products/{slug}`

## Tiêu chí nghiệm thu

1. Ưu tiên variantId hợp lệ từ liên kết. Nếu không có, chọn biến thể còn hàng đầu tiên hoặc biến thể đầu tiên để thông báo hết hàng.
2. Khi đổi SKU, đặt số lượng về 1. Chặn thao tác mua SKU hết hàng và không tăng số lượng vượt kho.

[Kế hoạch thực hiện](../plan/19-12-2026SelectVariant.md) · [Mục lục](../README.md)
