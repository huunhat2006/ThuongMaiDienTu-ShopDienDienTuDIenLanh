# Tạo lại một trường mô tả

**Kế hoạch** · 28-12-2026 · [Đặc tả tương ứng](../spec/28-12-2026RegenerateDescriptionField.md)

## Công việc

- [x] Đối chiếu tên trường và kiểu dữ liệu trả về, từ chối kết quả không phù hợp. [GeminiAiIntegrationServiceImpl.java](../../../backend/src/main/java/com/shopmini/modules/ai/service/impl/GeminiAiIntegrationServiceImpl.java)
- [x] Ghép riêng trường vừa sinh vào bản nháp và lọc HTML khi cần. [AiDescriptionGenerator.jsx](../../../frontend/src/components/admin/AiDescriptionGenerator.jsx) · [sanitizeHtml.js](../../../frontend/src/utils/sanitizeHtml.js)

## Cách kiểm tra lại

Sửa short_description bằng tay rồi tạo lại title_seo. Nội dung đã sửa phải còn nguyên. Giả lập phản hồi sai field_name và kiểm tra không có trường nào bị ghi đè.

Bộ test liên quan · [AiIntegrationServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/ai/AiIntegrationServiceTest.java) · [workflows.test.jsx](../../../frontend/src/test/workflows.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*AiIntegrationServiceTest"`. Trong `frontend/` chạy `npm run test -- src/test/workflows.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
