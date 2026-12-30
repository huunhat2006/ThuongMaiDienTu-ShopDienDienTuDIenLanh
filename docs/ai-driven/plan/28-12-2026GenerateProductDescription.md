# Sinh mô tả sản phẩm bằng AI

**Kế hoạch** · 28-12-2026 · [Đặc tả tương ứng](../spec/28-12-2026GenerateProductDescription.md)

## Công việc

- [x] Dùng khóa trong header, gửi JSON Schema và kiểm tra dữ liệu trước khi trả nháp đã lọc. [GeminiApiClient.java](../../../backend/src/main/java/com/shopmini/modules/ai/client/GeminiApiClient.java) · [GeminiAiIntegrationServiceImpl.java](../../../backend/src/main/java/com/shopmini/modules/ai/service/impl/GeminiAiIntegrationServiceImpl.java)
- [x] Cho chọn giọng văn, xem trước, áp dụng nháp và tiếp tục nhập thủ công nếu AI lỗi. [AiDescriptionGenerator.jsx](../../../frontend/src/components/admin/AiDescriptionGenerator.jsx) · [AdminProductFormPage.jsx](../../../frontend/src/pages/admin/AdminProductFormPage.jsx)

## Cách kiểm tra lại

Dùng phản hồi giả lập đủ sáu trường kèm thẻ script trong HTML. Xác nhận không còn script và sản phẩm chưa tự xuất bản. Thử tiếp với 429 và JSON thiếu trường.

Bộ test liên quan · [AiIntegrationServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/ai/AiIntegrationServiceTest.java) · [PromptSanitizerTest.java](../../../backend/src/test/java/com/shopmini/modules/ai/prompt/PromptSanitizerTest.java) · [workflows.test.jsx](../../../frontend/src/test/workflows.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*AiIntegrationServiceTest" --tests "*PromptSanitizerTest"`. Trong `frontend/` chạy `npm run test -- src/test/workflows.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
