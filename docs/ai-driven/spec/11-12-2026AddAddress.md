# Thêm địa chỉ nhận hàng

**Đặc tả** · 11-12-2026 · FR-AUTH-02

**Tác nhân** · Khách hàng đã đăng nhập

Khách nhập recipientName, phone, addressDetail và lựa chọn isDefault từ sổ địa chỉ hoặc checkout.

## Điểm vào

- `GET /api/v1/users/me/addresses`
- `POST /api/v1/users/me/addresses`

## Tiêu chí nghiệm thu

1. Mỗi tài khoản có tối đa 5 địa chỉ. Địa chỉ đầu tiên được đặt làm mặc định ngay cả khi không đánh dấu.
2. Lần thêm thứ 6 bị từ chối, số địa chỉ và lựa chọn mặc định cũ vẫn giữ nguyên.

[Kế hoạch thực hiện](../plan/11-12-2026AddAddress.md) · [Mục lục](../README.md)
