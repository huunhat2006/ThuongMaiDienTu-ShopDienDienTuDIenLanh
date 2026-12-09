# Shop Mini Điện – Điện tử – Điện lạnh (Tích hợp AI LLM + JSON)

Hệ thống thương mại điện tử chuyên ngành Điện máy – Điện tử – Điện lạnh hỗ trợ đa biến thể SKU, bộ lọc thông số kỹ thuật JSON, giỏ hàng đồng bộ DB, Voucher, thanh toán COD & VNPay/MoMo Sandbox (HMAC-SHA512 + IPN), cùng 2 phân hệ Google Gemini API (`JSON Schema`):

1. **AI Product Description Generator (Admin)**: Sinh toàn phần hoặc tái tạo (`Regenerate`) từng trường mô tả chuẩn SEO (ở trạng thái nháp Draft).
2. **AI Review Sentiment & Highlights Summarizer**: Tự động phân tích cảm xúc, ưu/nhược điểm bất đồng bộ (`@Async`) sau mỗi 3 đánh giá mới và lưu cache vào CSDL.

## Cấu trúc thư mục
- `frontend/`: ReactJS SPA (Vite + Redux Toolkit + TailwindCSS).
- `backend/`: Java 17 + Spring Boot 3.x (Gradle) RESTful API + Spring Security JWT + JPA + Gemini Integration.
- `database/`: Script khởi tạo MySQL 8.0, Flyway migrations và dữ liệu mẫu ngành Điện máy (180 sản phẩm / 6 danh mục).
- `infra/`: Cấu hình `.env.example`, `docker-compose.yml`, Dockerfile và Nginx reverse proxy.
- `docs/`: Tài liệu kiến trúc, API Contract, hướng dẫn tích hợp Gemini & Payment Sandbox.

## Khởi chạy nhanh
Xem chi tiết tại [docs/SETUP_GUIDE.md](./docs/SETUP_GUIDE.md).
