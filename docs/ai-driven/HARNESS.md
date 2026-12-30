# Kiểm chứng lặp lại

## Backend

Trong backend, đặt JAVA_HOME tới JDK 17 và dùng Gradle wrapper 8.10.2. Trên POSIX có thể dùng sh gradlew test nếu bản checkout thiếu quyền thực thi. Chạy ./gradlew test hoặc .\gradlew.bat test trên Windows. Thêm --rerun-tasks để chạy lại toàn bộ và --tests '*OrderServiceTest' để khoanh vùng. Đọc build/reports/tests/test/index.html và build/test-results/test/TEST-*.xml. Lần đầu cần tải dependency. Chỉ dùng --offline khi đã có cache.

JUnit 5 + Mockito kiểm tra nhánh nghiệp vụ. @SpringBootTest với @ActiveProfiles("test") dùng application-test.yml, H2 bộ nhớ ở chế độ MySQL, Hibernate create-drop, Flyway tắt, dữ liệu riêng. commerce.sql chỉ dọn các bảng trong H2 của CommerceTest và cung cấp hàm JSON tương thích cho test. Test gọi trực tiếp scheduler, lịch chạy nền bị tắt. MockMvc kiểm tra JSON, mã HTTP và quyền. Không dùng mật khẩu thật, không chạy reset_and_seed.ps1 lên DB đang sử dụng. Kiểm tra riêng SQL đặc thù MySQL trên schema trống tạm thời nếu có MySQL 8. H2 không xác nhận chỉ mục FULLTEXT hay hiệu năng MySQL.

Chặn HTTP Gemini bằng MockRestServiceServer hoặc mock client. Cố định phản hồi JSON, 429, 5xx và timeout, không gọi mạng. Với @Async chờ có giới hạn sau commit. Dùng khóa tạm cho IPN nội bộ, kiểm tra sai chữ ký, số tiền, gửi lại, hoàn kho và lượt voucher. Không gọi cổng thanh toán thật.

## Frontend

Trong frontend chạy npm ci, npm run test và npm run build. Vitest + jsdom + Testing Library giả lập ResizeObserver, đo kích thước biểu đồ và tương tác qua nút trên trang. Test dùng dữ liệu cố định, không phụ thuộc backend đang chạy. Kiểm tra thủ công thêm ở 375px và desktop với cả hai vai trò. Thử đổi kỳ liên tục, lỗi server, không có đơn, SKU hết hàng, giỏ đổi giá, voucher hết lượt, quay lại từ thanh toán và tạo lại một phần mô tả khi mất mạng.

## Chu trình

1. Red – Viết assertion cho kết quả mong đợi, chạy test đích và xác nhận đúng nguyên nhân lỗi.
2. Green – Sửa tối thiểu và chạy lại. TC-01 catalog, TC-02 bộ lọc, TC-03 COD, TC-04 IPN, TC-05 hết hạn, TC-06 mô tả, TC-07 đánh giá, TC-08 fallback.
3. Refactor – Đọc diff, giữ nguyên assertion nghiệp vụ, chạy toàn bộ suite và build. Ghi riêng trường hợp chưa kiểm chứng.
