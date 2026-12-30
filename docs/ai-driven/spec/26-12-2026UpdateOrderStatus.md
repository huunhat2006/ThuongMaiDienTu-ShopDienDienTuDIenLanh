# Chuyển trạng thái đơn hàng

**Đặc tả** · 26-12-2026 · FR-ORD-04 · `BR-05` · `BR-11`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên gửi orderStatus kế tiếp để xác nhận đơn COD, giao hàng hoặc ghi nhận kết quả giao.

## Điểm vào

- `PATCH /api/v1/admin/orders/{code}/status`

## Tiêu chí nghiệm thu

1. Đơn COD đi từ PENDING_CONFIRMATION qua CONFIRMED, SHIPPING rồi COMPLETED hoặc RETURNED. Khi hoàn thành COD, paymentStatus thành PAID. Trả hàng hoàn kho.
2. Không được tự xác nhận đơn PENDING_PAYMENT thay cho IPN. Chỉ hai trạng thái chờ được hủy. COMPLETED, RETURNED và CANCELLED không cho chuyển tiếp.

[Kế hoạch thực hiện](../plan/26-12-2026UpdateOrderStatus.md) · [Mục lục](../README.md)
