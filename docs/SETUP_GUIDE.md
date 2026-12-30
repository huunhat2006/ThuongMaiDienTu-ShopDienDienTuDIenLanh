# Chạy Shop Mini

Dùng JDK 17, MySQL 8, Node.js 20.19+ hoặc 22.12+ và npm. Gradle Wrapper 8.10.2 có trong backend. Các lệnh dưới đây bắt đầu từ thư mục gốc dự án. Dùng CSDL phát triển riêng và tài khoản MySQL có quyền tạo, thay đổi bảng trên CSDL đó.

## 1. Chọn đúng cách khởi tạo DB

Mở MySQL CLI từ thư mục gốc với `mysql --default-character-set=utf8mb4 -u root -p`. Với DB mới, tạo schema bằng lệnh sau.

```sql
source database/scripts/init_database.sql
```

| Trạng thái | Cách chạy |
|---|---|
| Schema trống hoặc có flyway_schema_history khớp V1–V4 | Giữ Flyway mặc định. Khi backend khởi động, Flyway áp dụng phần còn thiếu đến V5 từ classpath:db/migration. |
| Đã import thủ công V1–V4, chưa có flyway_schema_history | Sao lưu trước, kiểm tra đủ phiên bản và chưa có added_price, content_json, idx_orders_dashboard. Trong MySQL chọn USE shop_dien_tu_dien_lanh rồi source database/migrations/V5__cart_price_and_product_content.sql một lần. Đặt FLYWAY_ENABLED=false trong môi trường backend. |
| Đã import thủ công đến V5 | Chạy với FLYWAY_ENABLED=false, Hibernate vẫn kiểm tra schema. |
| Schema khác, đặc biệt bản 12 bảng | So sánh với các tệp SQL trong database/migrations trước khi nâng cấp. Tránh bật baseline tự động khi chưa đối chiếu. |

## 2. Backend

Trong PowerShell, dùng tài khoản MySQL đã được cấp quyền. Lệnh sinh JWT_SECRET bên dưới dành cho phiên dev, đổi khóa sẽ vô hiệu hóa token cũ. Khi triển khai, cấp khóa ổn định từ nơi quản lý bí mật.

```powershell
$env:DB_USERNAME = Read-Host 'Tên tài khoản MySQL'
$env:DB_PASSWORD = (Get-Credential -UserName $env:DB_USERNAME -Message 'MySQL').GetNetworkCredential().Password
$env:JWT_SECRET = [Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
Set-Location backend
.\gradlew.bat bootRun
```

Dòng sinh khóa dùng PowerShell 7.2+. Có thể đặt JWT_SECRET ngẫu nhiên từ bên ngoài thay thế. Các biến tùy chọn DB_HOST, DB_PORT và DB_NAME mặc định là localhost, 3306 và shop_dien_tu_dien_lanh. Khi chạy trực tiếp, Spring đọc biến môi trường của tiến trình. File infra/.env dành cho Compose. Backend ở http://localhost:8080 và Swagger UI ở http://localhost:8080/swagger-ui.html.

Sau khi backend khởi động thành công, chỉ trên DB dev trống đã có đủ bảng, nạp S1–S4 một lần trong MySQL CLI mở từ gốc repo.

```sql
USE shop_dien_tu_dien_lanh;
source database/seeds/S1__seed_users_and_vouchers.sql
source database/seeds/S2__seed_categories_brands.sql
source database/seeds/S3__seed_products_skus_specs.sql
source database/seeds/S4__seed_orders_and_reviews.sql
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM product_variants;
```

Có 180 sản phẩm và 361 SKU. Tránh chạy reset_and_seed.ps1 trên DB đã dùng Flyway vì script đó chạy lại cả migration. Tài khoản mẫu chỉ dành cho DB dev. Để thử admin bằng tài khoản tự tạo, đăng ký trên web rồi cấp ROLE_ADMIN cho đúng email trong bảng users của DB dev và đăng nhập lại.

## 3. Frontend

Mở terminal thứ hai tại thư mục gốc.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Truy cập http://localhost:5173 và /admin với tài khoản phù hợp. FE mặc định gọi http://localhost:8080/api/v1. Thay VITE_API_BASE_URL nếu đổi server. CORS cho phép localhost cổng 5173 và 3000. Giữ toàn bộ khóa AI, thanh toán và JWT ở backend. Thiếu GEMINI_API_KEY thì nhập mô tả thủ công. Dùng COD nếu chưa cấu hình cổng thử nghiệm.

## Docker Compose

Từ infra, sao chép .env.example thành .env nếu chưa có. Đặt DB_PASSWORD, MYSQL_ROOT_PASSWORD và JWT_SECRET, chỉnh FRONTEND_URL=http://localhost cho Nginx cổng 80. Chạy `docker compose up -d --build`. Nạp seed vào MySQL của Compose một lần theo bước 2. Hướng dẫn này không yêu cầu xóa volume.

Xem [kiểm thử](ai-driven/HARNESS.md), [tài liệu từng chức năng](ai-driven/README.md), [hợp đồng API](API_CONTRACT.md), [Gemini](AI_GEMINI_INTEGRATION.md) và [thanh toán](PAYMENT_SANDBOX_GUIDE.md).
