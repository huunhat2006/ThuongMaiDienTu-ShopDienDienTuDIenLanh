# Tìm kiếm và phân trang sản phẩm

**Đặc tả** · 18-12-2026 · FR-PROD-03 · `BR-02` · `TC-02`

**Tác nhân** · Mọi người xem cửa hàng

Người mua nhập keyword, chọn sort rồi chuyển trang bằng page và size. Kết quả trả items, page, size, totalElements và totalPages.

## Điểm vào

- `GET /api/v1/products`
- Giao diện /products

## Tiêu chí nghiệm thu

1. Kết hợp các từ khóa với tên sản phẩm, mô tả ngắn, hãng, danh mục, tên biến thể hoặc mã SKU. Sắp xếp theo giá, mới nhất hoặc bán chạy trước khi phân trang.
2. Không đếm trùng sản phẩm có nhiều SKU. Trang bắt đầu từ 1, kích thước trang được giới hạn trong khoảng 1–100 và trang vượt phạm vi trả danh sách rỗng.

[Kế hoạch thực hiện](../plan/18-12-2026SearchProducts.md) · [Mục lục](../README.md)
