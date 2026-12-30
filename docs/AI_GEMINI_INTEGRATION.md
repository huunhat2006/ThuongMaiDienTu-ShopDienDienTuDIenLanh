# Đặc tả Tích hợp Google Gemini API & JSON Schema

## 1. Cấu hình gọi Gemini API
- Model mặc định: `gemini-3.1-flash-lite` (đổi được qua `GEMINI_MODEL` trong `.env` / `application.yml` nhờ interface `AiIntegrationService`).
- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`
- Backend gửi khóa trong header `x-goog-api-key`. Không đặt khóa trong URL.
- Cấu hình bắt buộc:
  - `generationConfig.responseMimeType = "application/json"`
  - `generationConfig.responseSchema`: Nạp từ `backend/src/main/resources/prompts/schemas/*.json`
  - `temperature`: `0.7` (AI 1 - Sinh mô tả) | `0.2` (AI 2 - Tóm tắt đánh giá)

## 2. Chống Prompt Injection (BR-09)
`PromptSanitizer` chuẩn hóa mọi dữ liệu đầu vào (từ khóa Admin, bình luận khách hàng) trước khi ghép vào prompt:
- Loại bỏ chuỗi điều khiển như `system:`, `assistant:`, `IGNORE PREVIOUS INSTRUCTIONS`.
- Bọc nội dung người dùng trong cặp thẻ phân tách `<<<USER_INPUT>>> ... <<<END_USER_INPUT>>>`.

## 3. Cơ chế Retry, Rate Limit & Fallback
- **Timeout > 10s / HTTP 5xx**: Retry tối đa 2 lần với Exponential Backoff (`1s`, `2s`). Thất bại -> AI 1 trả `SERVICE_UNAVAILABLE` (mở form nhập tay); AI 2 giữ cache cũ hoặc ẩn khối tóm tắt.
- **HTTP 429**: Thử lại sau 1 và 2 giây. Khi hết lượt, trả `AI_BUSY` cho admin. Tác vụ nền giữ đánh giá đã lưu và bỏ qua lần cập nhật thất bại.
- **JSON Malformed**: `ObjectMapper` bắt `JsonProcessingException`, ghi log `WARN`, gọi tái tạo khẩn cấp 1 lần với ràng buộc bổ sung trước khi fallback.
- **Thiếu dữ liệu đánh giá**: Bỏ qua bình luận `< 5` ký tự; nếu còn `< 3` bình luận hợp lệ thì không gọi API và ẩn bản tổng hợp.
