# Kế hoạch triển khai

Mỗi mốc có phạm vi, đầu ra và cách kiểm tra. Chỉ đánh dấu khi có bằng chứng.

- [x] M0 · Đọc SRS, đối chiếu migrations, controller và router. Ghi SPEC, PLAN và HARNESS tại đây.
- [x] M1 · Dashboard. Thêm Recharts, lọc kỳ và trạng thái tải, lỗi, trống trong AdminDashboardPage. Kiểm tra bằng test FE và build.
- [x] M2 · Storefront và admin. Rà API, form, liên kết, điều hướng mobile, giỏ, thanh toán, AI và quyền. Kiểm tra test FE và build.
- [x] M3 · BE và DB. Cấu hình test riêng, đối chiếu MySQL và JPA, thêm stats và nối các luồng lõi. Viết test đỏ trước khi sửa mỗi nhóm. Kiểm tra MockMvc, repository và giao dịch.
- [x] M4 · TDD. Chạy lại TC-01 đến TC-08, dashboard, quyền, lỗi và rollback sau khi refactor. Đọc kết quả XML.
- [ ] M5 · Review. Kiểm tra diff, bí mật, lỗi, vệ sinh HTML, build và test lại. Ghi kết quả và giới hạn trong REVIEW_AND_REFACTOR.md.
