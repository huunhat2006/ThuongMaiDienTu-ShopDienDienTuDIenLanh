# Xóa mã giảm giá

**Đặc tả** · 22-12-2026 · FR-ORD-02 · `BR-04`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên dọn mã giảm giá chưa được gắn vào bất kỳ đơn hàng nào.

## Điểm vào

- `DELETE /api/v1/admin/vouchers/{id}`

## Tiêu chí nghiệm thu

1. Sau khi xóa thành công, danh sách quản trị và bước kiểm tra mã đều không còn nhận diện voucher này.
2. Voucher đã được đơn hàng tham chiếu không thể xóa. Các đơn đã lưu giữ nguyên thông tin giảm giá.

[Kế hoạch thực hiện](../plan/22-12-2026DeleteVoucher.md) · [Mục lục](../README.md)
