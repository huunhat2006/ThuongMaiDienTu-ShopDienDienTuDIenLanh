# Lọc theo thông số kỹ thuật

**Đặc tả** · 18-12-2026 · FR-PROD-03 · `BR-02` · `TC-02`

**Tác nhân** · Mọi người xem cửa hàng

Người mua kết hợp categoryId, brandIds lặp lại, minPrice, maxPrice, inverter, powerHp, powerWattsRange, capacityRange, capacityLiters, screenInch và gasType.

## Điểm vào

- `GET /api/v1/categories`
- `GET /api/v1/brands`
- `GET /api/v1/products`

## Tiêu chí nghiệm thu

1. Mỗi danh mục có filterKeys lấy từ specs_json và attributes_json. Khi đổi danh mục, loại các bộ lọc thông số cũ và quay lại trang 1.
2. Giá và thuộc tính biến thể phải khớp cùng một SKU. Thẻ sản phẩm chỉ hiển thị SKU phù hợp. Không gửi khoảng giá có giá tối thiểu lớn hơn tối đa.

[Kế hoạch thực hiện](../plan/18-12-2026FilterProducts.md) · [Mục lục](../README.md)
