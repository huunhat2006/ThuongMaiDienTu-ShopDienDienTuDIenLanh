# Làm mới tóm tắt AI theo yêu cầu

**Kế hoạch** · 28-12-2026 · [Đặc tả tương ứng](../spec/28-12-2026RefreshReviewSummary.md)

## Công việc

- [x] Gửi một yêu cầu làm mới cho đúng productId và hiển thị trạng thái đang xử lý. [AdminReviewsPage.jsx](../../../frontend/src/pages/admin/AdminReviewsPage.jsx) · [adminApi.js](../../../frontend/src/api/adminApi.js)
- [x] Dùng refreshSummaryAndReturn với forceRefresh, kiểm tra số bình luận tối thiểu và trả bản vừa lưu. [AiReviewSummaryService.java](../../../backend/src/main/java/com/shopmini/modules/ai/service/AiReviewSummaryService.java)

## Cách kiểm tra lại

Với sản phẩm đã phân tích 3 bình luận, thêm bình luận thứ 4 rồi làm mới thủ công. Đối chiếu số đã phân tích và thử lại với sản phẩm chỉ có 2 bình luận.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [AiIntegrationServiceTest.java](../../../backend/src/test/java/com/shopmini/modules/ai/AiIntegrationServiceTest.java)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest" --tests "*AiIntegrationServiceTest"`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
