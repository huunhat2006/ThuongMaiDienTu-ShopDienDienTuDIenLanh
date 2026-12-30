# Tổng hợp đánh giá tự động

**Kế hoạch** · 27-12-2026 · [Đặc tả tương ứng](../spec/27-12-2026SummarizeReviews.md)

## Công việc

- [x] Kết hợp AFTER_COMMIT và Async, kiểm tra ngưỡng trước khi gọi rồi kiểm tra lại dữ liệu trước khi lưu. [AiReviewSummaryService.java](../../../backend/src/main/java/com/shopmini/modules/ai/service/AiReviewSummaryService.java)
- [x] Tách bình luận khỏi chỉ thị hệ thống, lọc lệnh giả và yêu cầu JSON theo schema cảm xúc. [GeminiAiIntegrationServiceImpl.java](../../../backend/src/main/java/com/shopmini/modules/ai/service/impl/GeminiAiIntegrationServiceImpl.java) · [PromptSanitizer.java](../../../backend/src/main/java/com/shopmini/modules/ai/prompt/PromptSanitizer.java)

## Cách kiểm tra lại

Thử lần lượt ở mốc 2, 3, 5 và 6 bình luận. Chỉ mốc 3 và 6 kích hoạt cập nhật khi đã có kết quả trước. Mô phỏng timeout để xác nhận bình luận vẫn tồn tại.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [AiIntegrationServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/ai/AiIntegrationServiceTest.java) · [PromptSanitizerTest.java](../../../backend/src/test/java/com/shopmini/modules/ai/prompt/PromptSanitizerTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest" --tests "*AiIntegrationServiceTest" --tests "*PromptSanitizerTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
