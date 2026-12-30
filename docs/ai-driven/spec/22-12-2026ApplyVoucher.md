# Áp dụng voucher khi thanh toán

**Đặc tả** · 22-12-2026 · FR-ORD-02 · `BR-04` · `TC-03`

**Tác nhân** · Khách hàng đã đăng nhập

Khách nhập một code cho subtotalAmount của các SKU đã chọn. Máy chủ trả discountAmount và finalAmount dự kiến.

## Điểm vào

- `POST /api/v1/vouchers/validate`

## Tiêu chí nghiệm thu

1. Mã phải còn hạn, còn lượt và đạt minOrderValue. Giảm phần trăm làm tròn đến đồng, giới hạn theo maxDiscountAmount. Tổng giảm không vượt giá trị tạm tính.
2. Kiểm tra trước không tiêu lượt. Mã sai hoặc hết lượt không được trừ tiền. Khi đặt đơn phải kiểm tra lại trên giá trị do máy chủ tính.

[Kế hoạch thực hiện](../plan/22-12-2026ApplyVoucher.md) · [Mục lục](../README.md)
