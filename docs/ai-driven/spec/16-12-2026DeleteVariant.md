# Xóa biến thể SKU

**Đặc tả** · 16-12-2026 · FR-PROD-02 · `BR-01` · `BR-03` · `BR-10`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên loại một biến thể không còn kinh doanh nếu chưa được tham chiếu trong giỏ hay đơn hàng.

## Điểm vào

- `DELETE /api/v1/admin/variants/{id}`

## Tiêu chí nghiệm thu

1. Xóa theo đúng id biến thể, không ảnh hưởng các SKU khác cùng sản phẩm.
2. Nếu cart_items hoặc order_items tham chiếu SKU thì từ chối xóa. Id không tồn tại trả lỗi 404.

[Kế hoạch thực hiện](../plan/16-12-2026DeleteVariant.md) · [Mục lục](../README.md)
