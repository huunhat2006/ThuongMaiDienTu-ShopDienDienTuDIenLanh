# Chọn biến thể sản phẩm

**Kế hoạch** · 19-12-2026 · [Đặc tả tương ứng](../spec/19-12-2026SelectVariant.md)

## Công việc

- [x] Mang id của biến thể đang hiển thị vào liên kết chi tiết. [ProductCard.jsx](../../../frontend/src/components/product/ProductCard.jsx) · [FlashSaleCard.jsx](../../../frontend/src/components/product/FlashSaleCard.jsx)
- [x] Đồng bộ lựa chọn với giá, kho, giới hạn số lượng và thông số của SKU. [VariantSelector.jsx](../../../frontend/src/components/product/VariantSelector.jsx) · [ProductDetailPage.jsx](../../../frontend/src/pages/public/ProductDetailPage.jsx)

## Cách kiểm tra lại

Chọn SKU A với số lượng 2 rồi chuyển sang B có giá khác. Xác nhận số lượng trở về 1, giá thay đổi và nút mua bị khóa nếu B hết hàng.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
