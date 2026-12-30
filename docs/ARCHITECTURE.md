# Kiến trúc Hệ thống (Architecture Overview)

## 1. Kiến trúc tổng quan
Hệ thống vận hành theo mô hình **Multi-tiered Client-Server**:
- **Frontend (`frontend/`)**: ReactJS SPA + Redux Toolkit + TailwindCSS, phân tách theo Feature Modules (`auth`, `catalog`, `cart`, `checkout`, `orders`, `reviews`, `admin`).
- **Backend (`backend/`)**: Java 17 + Spring Boot 3.x theo kiến trúc **Modular Monolith**. Mỗi phân hệ nghiệp vụ đóng gói Controller, Service, Repository, Entity và DTO riêng; giao tiếp ngoại vi qua `RestClient` và giao diện `AiIntegrationService`.
- **Database (`database/`)**: MySQL 8.0 với kiểu `JSON` bản địa (`specs_json`, `attributes_json`, `pros_json`, `cons_json`), `FULLTEXT` index và transaction ACID.

### Cấu hình của Shop Mini

React 18 chạy trên Vite, quản lý trạng thái bằng Redux Toolkit, điều hướng bằng React Router và dùng Tailwind CSS. Axios gửi yêu cầu tới Spring Boot 3.3.5 qua `/api/v1`. Backend dùng Gradle, Spring Security, JWT và JPA. Các schema phản hồi Gemini nằm tại `backend/src/main/resources/prompts/schemas/`.

### Dữ liệu MySQL

Mốc 12 bảng của đề khác với 14 bảng nghiệp vụ do V1–V4 tạo trong repo, chưa tính `flyway_schema_history`.

| Phạm vi | Bảng |
|---|---|
| Tài khoản | users, user_addresses |
| Danh mục | categories, brands, products, product_variants |
| Giỏ và voucher | carts, cart_items, vouchers |
| Đơn và thanh toán | orders, order_items, payment_transactions |
| Đánh giá | reviews, product_review_summaries |

V5 giữ nguyên số bảng, thêm `cart_items.added_price`, `products.content_json` và chỉ mục trên `orders(created_at, order_status)`. S1–S4 nạp 6 danh mục, 12 thương hiệu, 180 sản phẩm và 361 SKU. Xem [tài liệu theo chức năng](ai-driven/README.md).

## 2. Máy trạng thái Đơn hàng (`OrderStateMachine`)
- `PENDING_PAYMENT` → `CONFIRMED` (IPN thành công) | `CANCELLED` (Khách hủy / Quá hạn 15 phút)
- `PENDING_CONFIRMATION` (COD) → `CONFIRMED` | `CANCELLED`
- `CONFIRMED` → `SHIPPING`
- `SHIPPING` → `COMPLETED` | `RETURNED`
- Trạng thái kết thúc (`COMPLETED`, `CANCELLED`, `RETURNED`) không cho phép chuyển ngược.

## 3. Chiến lược Tồn kho & Giữ hàng
- **COD**: Trừ `product_variants.stock_quantity` ngay khi tạo đơn `PENDING_CONFIRMATION`.
- **Online (VNPay/MoMo)**: Khóa giữ tồn kho ngay khi tạo đơn `PENDING_PAYMENT`. `OrderExpirationScheduler` quét các đơn quá 15 phút chưa thanh toán để chuyển `CANCELLED`, hoàn tồn kho SKU và hoàn lượt dùng Voucher.

## 4. Tách biệt & Chịu lỗi AI (Fail-safe Decoupling)
- **AI 1 (Mô tả sản phẩm)**: Gọi đồng bộ có timeout 10s + Retry (2 lần, Exponential Backoff 1s/2s). Kết quả trả về trạng thái nháp (**Draft**) trên form Admin; nếu AI lỗi, mở khóa form nhập thủ công.
- **AI 2 (Tóm tắt đánh giá)**: Kích hoạt qua `ReviewCreatedEvent` + `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` khi có tối thiểu 3 đánh giá và thêm >= 3 đánh giá mới kể từ lần phân tích gần nhất. Lỗi API AI không ảnh hưởng luồng lưu bình luận hay hiển thị trang sản phẩm.
