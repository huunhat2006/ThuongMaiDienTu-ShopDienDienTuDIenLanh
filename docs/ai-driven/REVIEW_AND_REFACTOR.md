# Báo cáo kiểm tra Shop Mini · 30/12/2026

## Kết quả đã đo

| Kiểm tra | Kết quả |
|---|---|
| Backend, JDK 17, Gradle 8.10.2 | 39/39 test trong 13 lớp, 0 lỗi, 0 thất bại, 0 bỏ qua. Đọc từ XML sau khi chạy lại toàn bộ. bootJar thành công. |
| Frontend trên Windows | npm ci thành công trong thư mục trống. Vitest 12/12 trong 2 tệp. Vite build 2.319 module, 0 lỗi. |
| JAR + MySQL 8.0.44 tạm | Flyway chạy V1–V5 từ classpath, tạo 14 bảng nghiệp vụ. Hibernate kiểm tra schema thành công. S1–S4 nạp 6 danh mục, 180 sản phẩm, 361 SKU. |
| Lọc và mua hàng | Lọc một hãng, Inverter, R32, 10–15 triệu ở danh mục 1 được 5 sản phẩm, 2 trên trang đầu. Đăng ký, tạo địa chỉ, thêm giỏ, đặt COD được PENDING_CONFIRMATION, giỏ hết SKU vừa đặt. |
| Quản trị | Ba kỳ trả 7, 30, 12 điểm, mỗi kỳ có 6 nhóm cột. Doanh thu mẫu 30 triệu, tăng thành 40 triệu sau khi xác nhận, giao và hoàn tất đơn thử. Đã gửi và đọc lại 1 đánh giá trong DB. Tạo được sản phẩm DRAFT có 2 SKU, lưu ảnh và bỏ thẻ script. |

Lệnh thực chạy trong backend là `.\gradlew.bat test --offline --no-daemon --max-workers=2 --console=plain bootJar --continue --rerun-tasks`. Trong frontend đã chạy `npm.cmd run test` và `npm.cmd run build`. Mạng tải gói bị giới hạn nên lần chạy này dùng cache Gradle và npm cục bộ, trong đó H2 được cấp từ kho tạm ngoài repo. Bản checkout mới cần tải dependency từ Maven Central và npm hoặc dùng cache đầy đủ. Dùng [HARNESS.md](HARNESS.md) để chạy lại.

Trong lần kiểm tra tích hợp riêng, React Router và Redux chạy trong jsdom, Axios gọi Spring Boot qua HTTP đến MySQL tạm. Đã xác nhận nội dung của 11 trang gồm trang chủ, tìm kiếm, chi tiết SKU, lịch sử đơn, giỏ hàng và 6 trang quản trị. Dashboard hiển thị 3 biểu đồ với dữ liệu từ API. Lần chạy này phát hiện PublicRoute làm mất danh mục từ MainLayout. Đã sửa cách chuyển tiếp context và bổ sung hai test hồi quy trong workflows.test.jsx. Phép thử với MySQL tạm tách khỏi bộ test mặc định để không đòi hỏi DB bên ngoài.

## Giao diện và API

- Dashboard gọi GET /api/v1/admin/dashboard/stats theo kỳ, giữ endpoint tổng quan cũ. Tách Recharts thành phần tải riêng theo route. Biểu đồ đường và cột có hai trục tiền và số lượng. Vành khuyên chuyển giữa trạng thái đơn và cảm xúc AI. Có skeleton, lỗi tải, thử lại và trạng thái trống.
- Biểu đồ đường ghi nhận doanh thu sau voucher của các đơn hoàn tất theo ngày tạo ở Việt Nam. Số đơn bao gồm mọi trạng thái. Biểu đồ cột tính giá bán tại thời điểm đặt trước voucher theo danh mục hiện tại. Do đó hai tổng có thể chênh nhau. Cảm xúc tính theo từng bản tổng hợp AI cập nhật trong kỳ, không đếm từng bình luận.
- Admin dùng API danh mục, thương hiệu, sản phẩm nhiều SKU, đơn hàng, voucher, kiểm duyệt đánh giá và làm mới tổng hợp. Trợ lý cho chọn giọng văn, sửa nháp, tạo lại từng trường, nhập tay khi lỗi. Nội dung lưu vào DB sau thao tác lưu của admin.
- Storefront dùng dữ liệu danh mục, hãng, sản phẩm và đánh giá từ backend. Bộ lọc theo thông số của danh mục, trình duyệt giữ lựa chọn trong URL. Giá và tồn kho cập nhật khi đổi biến thể. Thẻ sản phẩm liên kết tới SKU phù hợp. Kiểm tra lại giá và kho khi đặt hàng.
- Đăng nhập, đăng ký, quyền, hồ sơ, địa chỉ, giỏ, voucher, checkout, lịch sử sáu tab, hủy đơn và đánh giá dùng API thực. Bỏ cơ chế đăng nhập và tạo đơn giả khi lỗi mạng. Flash Sale dùng SKU giảm giá và đã bỏ đồng hồ đếm ngược tự đặt lại do DB chưa cung cấp thời gian kết thúc. Trang kết quả đọc trạng thái từ backend kể cả khi URL báo thành công.
- Xem [mục lục theo chức năng](README.md) để tra đặc tả, kế hoạch và quy tắc BR-01 đến BR-12. Xem [hợp đồng API](../API_CONTRACT.md) để đối chiếu đường dẫn và phản hồi.

## Các mốc đã hoàn thành

| Mốc | Phạm vi đã đối chiếu |
|---|---|
| M0 | SRS, cấu trúc repo, hợp đồng API và môi trường kiểm thử |
| M1 | Dashboard quản trị, bộ lọc kỳ và ba loại biểu đồ |
| M2 | Luồng cửa hàng, màn hình quản trị, biểu mẫu và quyền truy cập |
| M3 | Spring Boot, kết nối MySQL, migration và các giao dịch nghiệp vụ |
| M4 | Kiểm thử TC-01 đến TC-08, quyền, xử lý lỗi và rollback |
| M5 | Rà soát thay đổi, xử lý ngoại lệ, lọc HTML, chạy lại test và build |

## Kiểm chứng theo tình huống

| Mã | Hành vi và lớp kiểm tra |
|---|---|
| TC-01 | CommerceTest và AdminCatalogServiceTest kiểm tra SKU trùng, giá bán vượt giá gốc, xóa danh mục và thương hiệu đang được dùng. |
| TC-02 | CommerceTest kiểm tra filterKeys, phân trang, công suất và khoảng giá phải khớp cùng một SKU. |
| TC-03 | CommerceTest và OrderServiceTest đối chiếu snapshot, kho, voucher, thay đổi giá, rollback, thiếu hàng và KPI. |
| TC-04 | CommerceTest, PaymentServiceTest và MomoGatewayStrategyTest kiểm tra chữ ký, thuật toán, sai số tiền, callback muộn, gọi lặp và lỗi tạo giao dịch. |
| TC-05 | CommerceTest và OrderExpirationSchedulerTest kiểm tra hết hạn, chạy lặp và hoàn kho cùng lượt voucher. |
| TC-06 | AiIntegrationServiceTest kiểm tra schema, HTML và tạo lại một trường. |
| TC-07 | CommerceTest kiểm tra đơn hoàn tất, chặn đánh giá lặp, luồng async sau commit và tổng tỷ lệ 100%. |
| TC-08 | AiIntegrationServiceTest, PromptSanitizerTest và CommerceTest kiểm tra JSON thiếu trường, 429, 5xx, timeout, chỉ thị giả và giữ đánh giá khi AI lỗi. |
| Bổ sung | DashboardStatsServiceTest kiểm tra đủ kỳ, quyền, 400 và 404. OrderStateMachineTest kiểm tra chuyển trạng thái. VoucherServiceTest kiểm tra hạn, lượt, mức tối thiểu và trần. LoginAttemptServiceTest và UserServiceAddressTest kiểm tra khóa đăng nhập và địa chỉ thứ sáu. CommerceTest kiểm tra đổi và xóa địa chỉ mặc định. |
| Frontend | dashboard.test.jsx có 4 test về ba biểu đồ, chọn kỳ, lỗi, thử lại, dữ liệu trống, từ chối tạo đơn offline và form đánh giá. workflows.test.jsx có 8 test về tạo lại nội dung, lọc HTML, nhập tay, lỗi đồng bộ giỏ, bộ lọc, token hết hạn, trạng thái thanh toán và truyền dữ liệu danh mục qua router tới trang chủ và trang tìm kiếm. |

Các lỗi ghi nhận trước khi sửa gồm thiếu filterKeys, báo giỏ trống khi mất mạng và trả 500 thay vì 404 cho URL sai. Đã chạy lại những assertion đó cùng toàn bộ bộ test. Điều chỉnh test khóa đăng nhập theo yêu cầu sai hơn 5 lần, kiểm tra cả lần thứ 5 chưa khóa và lần thứ 6 bị khóa.

## Review và refactor

- Axios mở ApiResponse ở một chỗ. Bỏ kho dữ liệu mô phỏng thừa. Chia sẻ logic KPI với dashboard cũ. Truy vấn nhóm theo kỳ và bù khoảng trống, tránh gọi API cho từng ngày.
- Đặt khóa khi thay đổi trạng thái đơn, xử lý IPN và địa chỉ. Giao dịch đặt hàng lưu snapshot, cập nhật kho, lượt voucher và giỏ. Công việc hết hạn bỏ qua đơn đã xử lý.
- Gemini dùng header cho khóa, lọc đầu vào, ràng buộc JSON, kiểm tra trường bắt buộc và kiểu dữ liệu. Lỗi tạm thời thử lại sau 1 và 2 giây. Tóm tắt dùng tối đa 100 bình luận hợp lệ gần nhất, kiểm tra lại dữ liệu trước khi lưu. jsoup và DOMPurify lọc HTML.
- Chuẩn hóa lỗi tài nguyên thiếu trong RestControllerAdvice, hạn chế ghi nội dung lỗi SQL và AI. Không lưu khóa dịch vụ hoặc mật khẩu cấu hình trong mã. Bộ đếm đăng nhập hiện nằm trong bộ nhớ từng tiến trình, cần kho chia sẻ nếu triển khai nhiều instance.
- Giữ 14 bảng nghiệp vụ của repo. Tên PENDING_CONFIRMATION tương ứng PENDING của đề, giữ thêm RETURNED. VNPay dùng HMAC-SHA512, MoMo captureWallet mặc định HMAC-SHA256. Mô phỏng môn học cấu hình MOMO_ALGORITHM=HmacSHA512. Xem [hướng dẫn Sandbox](../PAYMENT_SANDBOX_GUIDE.md).

## Chạy nhanh

1. Tạo schema MySQL 8 trống bằng database/scripts/init_database.sql. Với DB V1–V4 đã nhập thủ công, sao lưu, kiểm tra rồi áp dụng riêng V5 và đặt FLYWAY_ENABLED=false. DB đã có lịch sử Flyway thì để Flyway nâng cấp.
2. Đặt DB_USERNAME, DB_PASSWORD, JWT_SECRET và JAVA_HOME. Trong backend chạy `.\gradlew.bat bootRun`. Trên DB mới, chờ Flyway chạy xong rồi nạp database/seeds/S1 đến S4 theo thứ tự đúng một lần.
3. Trong frontend chạy `npm ci`, `npm run dev` và mở http://localhost:5173. Dùng tài khoản ROLE_ADMIN cho /admin. Xem [hướng dẫn chi tiết](../SETUP_GUIDE.md).

## Phạm vi xác minh

Đã dùng DB tạm, tách khỏi dữ liệu đang sử dụng. Gemini và các cổng thanh toán được mô phỏng, chưa thực hiện giao dịch với dịch vụ bên ngoài. Trình duyệt thử nghiệm hết thời gian kết nối localhost nên chưa xác nhận bố cục trên màn hình thật. Chưa chạy Docker Compose hay đo hiệu năng tải cao. Recharts 2.15.4 là phiên bản sẵn trong cache khi làm việc ngoại tuyến. npm cảnh báo nhánh này đã hết hỗ trợ. Nên kiểm tra nâng lên v3 khi có thể tải dependency.
