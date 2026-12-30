# Lọc theo thông số kỹ thuật

**Kế hoạch** · 18-12-2026 · [Đặc tả tương ứng](../spec/18-12-2026FilterProducts.md)

## Công việc

- [x] Tổng hợp các khóa hiện có và chỉ hiển thị bộ lọc tương ứng với ngành hàng. [CategoryRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/CategoryRepository.java) · [TechSpecFilterSidebar.jsx](../../../frontend/src/components/product/TechSpecFilterSidebar.jsx)
- [x] Lọc trên cùng dòng biến thể và giới hạn các SKU trả về theo tập id đã khớp. [ProductSearchRepository.java](../../../backend/src/main/java/com/shopmini/modules/catalog/repository/ProductSearchRepository.java) · [CatalogService.java](../../../backend/src/main/java/com/shopmini/modules/catalog/service/CatalogService.java)

## Cách kiểm tra lại

Tạo SKU 1 HP giá 10 triệu và SKU 2 HP giá 18 triệu trên cùng sản phẩm. Lọc 2 HP với trần 15 triệu phải loại sản phẩm. Tăng trần lên 18 triệu chỉ trả SKU 2 HP.

Bộ test liên quan · [CommerceTest.java](../../../backend/src/test/java/com/shopmini/CommerceTest.java) · [workflows.test.jsx](../../../frontend/src/test/workflows.test.jsx)

Trong `backend/` chạy `.\gradlew.bat test --tests "*CommerceTest"`. Trong `frontend/` chạy `npm run test -- src/test/workflows.test.jsx`.

[Môi trường kiểm thử](../HARNESS.md) · [Mục lục](../README.md)
