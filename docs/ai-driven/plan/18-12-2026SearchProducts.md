# Tìm kiếm và phân trang sản phẩm

**Kế hoạch** · 18-12-2026 · [Đặc tả tương ứng](../spec/18-12-2026SearchProducts.md)

## Công việc

- [x] Ghi từ khóa, thứ tự sắp xếp và trang vào URL để khôi phục khi quay lại. [Header.jsx](../../../frontend/src/components/layout/Header.jsx) · [CatalogPage.jsx](../../../frontend/src/pages/public/CatalogPage.jsx)
- [x] Đếm id sản phẩm phân biệt, áp dụng thứ tự ổn định rồi giới hạn kết quả theo trang. [ProductSearchRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductSearchRepository.java)

## Cách kiểm tra lại

Tìm một từ khóa khớp ít nhất hai sản phẩm. So sánh trang 1 và 2 với size bằng 1, kiểm tra hai id khác nhau và tổng số sản phẩm giống nhau.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [workflows.test.jsx](../../../frontend/src/test/workflows.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`. Trong `frontend/` chạy `npm run test -- src/test/workflows.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
