# Thêm biến thể SKU

**Đặc tả** · 16-12-2026 · FR-PROD-02 · `BR-01` · `TC-01`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên bổ sung một lựa chọn bán hàng cho productId hiện có bằng skuCode, variantName, attributes, originalPrice, salePrice và stockQuantity.

## Điểm vào

- `POST /api/v1/admin/variants`

## Tiêu chí nghiệm thu

1. Chuẩn hóa mã SKU thành chữ hoa và kiểm tra duy nhất trên toàn hệ thống. Giá và tồn kho thuộc riêng biến thể.
2. Thiếu productId, trùng mã kể cả khác kiểu chữ, giá âm, tồn âm hoặc salePrice lớn hơn originalPrice đều bị từ chối.

[Kế hoạch thực hiện](../plan/16-12-2026AddVariant.md) · [Mục lục](../README.md)
