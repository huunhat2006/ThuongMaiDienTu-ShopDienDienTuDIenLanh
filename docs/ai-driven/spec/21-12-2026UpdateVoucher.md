# Chỉnh sửa mã giảm giá

**Đặc tả** · 21-12-2026 · FR-ORD-02 · `BR-04`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên sửa điều kiện ưu đãi hoặc thời gian hiệu lực của mã đang có mà vẫn giữ lịch sử sử dụng.

## Điểm vào

- `PUT /api/v1/admin/vouchers/{id}`

## Tiêu chí nghiệm thu

1. Lưu lại theo id, giữ usedCount và áp dụng cấu hình mới cho các lần kiểm tra voucher sau đó.
2. Không cho đổi thành mã của voucher khác hay giảm usageLimit xuống dưới usedCount.

[Kế hoạch thực hiện](../plan/21-12-2026UpdateVoucher.md) · [Mục lục](../README.md)
