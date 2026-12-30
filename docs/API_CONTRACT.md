# Đặc tả API Contract (RESTful Endpoints)

Đường dẫn gốc `/api/v1`. Xem [hợp đồng và BR-01 đến BR-12](ai-driven/SPEC.md).

## 1. Auth & Profile (`/auth`, `/users`)
- `POST /auth/register` — Đăng ký tài khoản (`ROLE_CUSTOMER`, BCrypt 10).
- `POST /auth/login` — Đăng nhập, trả về `accessToken` (1h) & `refreshToken` (7d). Khóa 15 phút nếu sai > 5 lần.
- `POST /auth/refresh` — Cấp lại `accessToken`.
- `GET /users/me` & `PUT /users/me` — Xem/cập nhật hồ sơ.
- `GET/POST/PUT/DELETE /users/me/addresses` — Quản lý sổ địa chỉ (tối đa 5 địa chỉ, 1 mặc định).

## 2. Catalog & Dynamic Spec Filter (`/categories`, `/brands`, `/products`)
- `GET /categories`, `GET /brands` — Danh sách danh mục & thương hiệu đang hoạt động. Mỗi danh mục có `filterKeys`.
- `GET /products` — Tìm kiếm & lọc đa tiêu chí (`keyword`, `categoryId`, `brandIds`, `minPrice`, `maxPrice`, `inverter`, `powerHp`, `powerWattsRange`, `capacityRange`, `capacityLiters`, `screenInch`, `gasType`, `sort`, `page`, `size`).
- `GET /products/{slug}` — Chi tiết sản phẩm gốc, danh sách biến thể SKU (`stockQuantity`), và `aiReviewSummary`.

## 3. Cart, Voucher & Orders (`/cart`, `/vouchers`, `/orders`)
- `GET /cart`, `POST /cart/items`, `PUT /cart/items/{itemId}`, `DELETE /cart/items/{itemId}` — Đồng bộ giỏ hàng DB & kiểm tra tồn kho khả dụng.
- `POST /vouchers/validate` — Kiểm tra mã giảm giá & tính thử chiết khấu theo `subtotal`.
- `POST /orders` — Đặt hàng (`COD` | `VNPAY` | `MOMO`), lưu Snapshot & trừ/giữ tồn kho.
- `GET /orders`, `GET /orders/{orderCode}`, `POST /orders/{orderCode}/cancel` — Xem & hủy đơn `PENDING_*`.

## 4. Payment Webhooks (`/payments`)
- `GET /payments/vnpay/ipn` — Webhook IPN VNPay Sandbox (xác minh chữ ký `HMAC-SHA512`).
- `POST /payments/momo/ipn` — Webhook IPN MoMo Sandbox (xác minh chữ ký `HMAC-SHA256`/`HMAC-SHA512`).

## 5. Reviews (`/reviews`)
- `GET /products/{productId}/reviews` — Danh sách bình luận hiển thị (`is_visible = true`).
- `POST /reviews` — Gửi đánh giá 1-5 sao cho SKU thuộc đơn `COMPLETED` (kích hoạt tổng hợp AI bất đồng bộ sau commit).

## 6. Admin (`/admin/**` — yêu cầu `ROLE_ADMIN`)

- `GET /admin/dashboard/stats?range=7d|30d|12m` — KPI, danh sách vận hành, `trend`, `categories`, `statuses` và `sentiments`. Giữ `GET /admin/dashboard` cho tổng quan toàn thời gian.
- `POST/PUT/DELETE /admin/categories/**`, `/admin/brands/**`
- `POST/PUT/DELETE /admin/products/**`, `/admin/variants/**`
- `POST/PUT/DELETE /admin/vouchers/**`
- `PATCH /admin/orders/{orderCode}/status` — Chuyển trạng thái theo State Machine.
- `PATCH /admin/reviews/{reviewId}/visibility` — Ẩn/hiện bình luận.
- `POST /admin/reviews/products/{productId}/ai-summary/refresh` — Làm mới tóm tắt AI thủ công.
- `POST /admin/ai/products/generate-description` — Sinh mô tả sản phẩm toàn phần (3 tone giọng văn).
- `POST /admin/ai/products/regenerate-field` — Tái tạo riêng 1 trường (`title_seo`, `short_description`, `detailed_description_html`, `highlights`, `suggested_tags`, `target_audience`).
