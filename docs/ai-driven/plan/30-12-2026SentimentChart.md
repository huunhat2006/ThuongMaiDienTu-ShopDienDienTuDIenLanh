# Biểu đồ tỷ trọng cảm xúc AI

**Kế hoạch** · 30-12-2026 · [Đặc tả tương ứng](../spec/30-12-2026SentimentChart.md)

## Công việc

- [x] Nhóm overall_sentiment theo ba nhãn, lọc thời gian cập nhật và bổ sung nhóm có số lượng bằng 0. [DashboardStatsService.java](../../../backend/src/main/java/com/shopmini/modules/admin/service/DashboardStatsService.java)
- [x] Chuyển dữ liệu vành khuyên giữa statuses và sentiments, thay chú giải và tính lại tỷ lệ theo tổng của nhóm đang xem. [DashboardCharts.jsx](../../../frontend/src/components/admin/DashboardCharts.jsx)

## Cách kiểm tra lại

Tạo một bản tích cực từ 10 bình luận và một bản tiêu cực từ 3 bình luận. Hai lát đều chiếm 50%. Chuyển lại chế độ đơn hàng và kiểm tra không đổi kỳ.

Bộ test liên quan · [DashboardStatsServiceTest.java](../../../backend/src/test/java/com/shopmini/DashboardStatsServiceTest.java) · [dashboard.test.jsx](../../../frontend/src/test/dashboard.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*DashboardStatsServiceTest"`. Trong `frontend/` chạy `npm run test -- src/test/dashboard.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
