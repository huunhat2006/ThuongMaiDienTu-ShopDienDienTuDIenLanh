# Hướng dẫn Cài đặt & Chạy Dự án

## 1. Yêu cầu môi trường
- **Java 17+** & **Gradle 8.10+** (hoặc Gradle Wrapper `./gradlew` / `gradlew.bat`)
- **Node.js 20+** & **npm**
- **MySQL 8.0** (hoặc dùng Docker Compose)
- **Google Gemini API Key** (lấy tại Google AI Studio)
- **VNPay / MoMo Sandbox Credentials** (nếu kiểm thử thanh toán trực tuyến)

## 2. Cấu hình biến môi trường
1. Sao chép `infra/.env.example` thành `infra/.env` (dùng cho Docker) hoặc thiết lập biến môi trường hệ thống khi chạy local.
2. Sao chép `frontend/.env.example` thành `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api/v1
   ```
   > **Lưu ý bảo mật:** Không bao giờ đưa `GEMINI_API_KEY`, `JWT_SECRET`, `VNPAY_HASH_SECRET`, `MOMO_SECRET_KEY` vào `frontend/.env`.

## 3. Khởi chạy bằng Docker Compose (Khuyến nghị)
```powershell
cd infra
copy .env.example .env
# Điền thông tin DB, JWT_SECRET, GEMINI_API_KEY vào infra/.env
docker compose up -d --build
```
- Frontend: `http://localhost`
- Backend Swagger UI: `http://localhost:8080/swagger-ui.html`

## 4. Khởi chạy phát triển cục bộ (Local Dev)
### Bước 1: Chuẩn bị MySQL & Seed Data (180 sản phẩm / 6 danh mục)
```powershell
# Tạo database
mysql -u root -p < database/scripts/init_database.sql
# (Tùy chọn) Sinh lại file SQL seed từ script Python nếu chỉnh sửa dữ liệu mẫu:
python database/scripts/generate_seed_data.py
# Chạy backend để Flyway tự áp dụng database/migrations/, sau đó nạp seed data:
./database/scripts/reset_and_seed.ps1
```

### Bước 2: Chạy Backend với Gradle (từ thư mục `backend/`)
> Nếu chưa có `backend/gradle/wrapper/gradle-wrapper.jar`, chạy `gradle wrapper --gradle-version 8.10.2` trước khi dùng `gradlew.bat`.

```powershell
cd backend
.\gradlew.bat bootRun
# Hoặc nếu dùng Gradle cài sẵn trên máy:
gradle bootRun
```

### Bước 3: Chạy Frontend (từ thư mục `frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
Truy cập `http://localhost:5173`.
