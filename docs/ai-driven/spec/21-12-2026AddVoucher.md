# Tạo mã giảm giá

**Đặc tả** · 21-12-2026 · FR-ORD-02 · `BR-04`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên nhập mã, loại giảm, giá trị, ngưỡng đơn, giới hạn lượt và thời gian hiệu lực tại /admin/vouchers.

## Điểm vào

- `POST /api/v1/admin/vouchers`
- `GET /api/v1/admin/vouchers`

## Tiêu chí nghiệm thu

1. Mã được cắt khoảng trắng và chuyển thành chữ hoa. Hỗ trợ PERCENT và FIXED_AMOUNT. Mã phần trăm cần trần giảm dương và tỷ lệ tối đa 100%.
2. Từ chối mã trùng, giá trị không dương, giới hạn lượt dưới 1 hoặc thời điểm kết thúc không sau thời điểm bắt đầu.

[Kế hoạch thực hiện](../plan/21-12-2026AddVoucher.md) · [Mục lục](../README.md)
