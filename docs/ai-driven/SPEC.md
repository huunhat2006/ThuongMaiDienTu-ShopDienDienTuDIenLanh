# Đặc tả Shop Mini

## Phạm vi và nguồn chuẩn

React 18 + Vite + Redux Toolkit + React Router + Tailwind gọi Axios qua /api/v1. Spring Boot 3.3.5 (Gradle, Java 17) tách controller, service giao dịch, repository JPA và DTO theo module. Spring Security kiểm tra JWT và quyền phía máy chủ. Gemini qua RestClient nhận JSON Schema từ resources/prompts/schemas, có chế độ nhập tay và cache độc lập với checkout.

SRS trong thư mục gốc quy định BR và TC. Mốc 12 bảng trong đề khác với 14 bảng thực tế của V1–V4 MySQL 8. Giữ users, user_addresses, categories, brands, products, product_variants, carts, cart_items, vouchers, orders, order_items, payment_transactions, reviews và product_review_summaries. Không tính flyway_schema_history. S1–S4 nạp mẫu 6 danh mục, 12 thương hiệu, 180 sản phẩm, 361 SKU. V5 giữ nguyên số bảng, thêm cart_items.added_price để so sánh giá, products.content_json cho nội dung biên tập và chỉ mục orders(created_at, order_status).

## Hợp đồng

ApiResponse<T> gồm success (boolean), code (OK hoặc mã nghiệp vụ), message, timestamp (ISO-8601 UTC), data (T khi thành công), errorCode (trùng code khi lỗi). Bỏ trường null. Trang gồm items, page (từ 1), size, totalElements, totalPages. FE đọc data một lần, hiển thị lỗi HTTP, không tự tạo giao dịch khi mất mạng. IPN theo giao thức của cổng. Tiền VND tính bằng BigDecimal trên server. Các đường dẫn bên dưới bỏ tiền tố /api/v1.

| Phạm vi | Đường dẫn chính |
|---|---|
| Công khai | POST /auth/register, /auth/login, /auth/refresh. GET /categories, /brands, /products, /products/{slug}, /products/{id}/reviews |
| Tài khoản JWT | GET, PUT /users/me. PUT /users/me/password. GET, POST /users/me/addresses. PUT, DELETE /users/me/addresses/{id}. PUT .../{id}/default |
| Mua hàng JWT | GET /cart. POST /cart/items. PUT, DELETE /cart/items/{id}. POST /vouchers/validate. GET, POST /orders. GET /orders/{code}. POST /orders/{code}/cancel, /reviews |
| IPN | GET /payments/vnpay/ipn, POST /payments/momo/ipn. Không dùng kết quả từ URL trình duyệt để đánh dấu đã trả tiền |
| ROLE_ADMIN | GET /admin/dashboard, /admin/dashboard/stats?range=7d\|30d\|12m. GET, POST /admin/{categories,brands,products,vouchers}. PUT, DELETE theo /{id}. GET /admin/products/{id}. PATCH /admin/products/{id}/status. POST /admin/variants, PUT, DELETE /admin/variants/{id} |
| Vận hành | GET /admin/orders, /admin/reviews, /admin/reviews/summaries. PATCH /admin/orders/{code}/status, /admin/reviews/{id}/visibility |
| AI quản trị | POST /admin/ai/products/generate-description, /admin/ai/products/regenerate-field, /admin/reviews/products/{productId}/ai-summary/refresh, /admin/ai/products/{productId}/summarize-reviews |

GET /categories trả filterKeys theo thông số đang có của từng danh mục. Danh sách tìm kiếm chỉ trả các SKU khớp đồng thời điều kiện giá và thuộc tính. GET /products/{slug} trả đầy đủ SKU để đổi lựa chọn.

GET /products nhận keyword, categoryId, brandIds, minPrice, maxPrice, inverter, powerHp, powerWattsRange, capacityRange, capacityLiters, screenInch, gasType, sort, page, size. Các brandIds được gửi lặp lại theo tên tham số. JWT access 1 giờ, refresh 7 ngày. Sai lần thứ sáu khóa 15 phút. Tối đa 5 địa chỉ với đúng một mặc định khi có địa chỉ.

Dashboard mặc định 30d. kpis.totalRevenue theo kỳ. pendingOrdersCount, lowStockCount, totalReviewsCount, recentPendingOrders và lowStockVariants phản ánh tình trạng vận hành hiện tại. Thống kê theo ngày tạo đơn ở Việt Nam, gồm hôm nay hoặc tháng hiện tại, bù kỳ trống bằng 0. trend[{period,revenue,orders}] đếm mọi đơn, doanh thu sau giảm chỉ từ COMPLETED. categories[{name,revenue,quantity}] tính theo giá snapshot trước voucher của đơn hoàn thành. statuses[{status,count}] dùng PENDING_CONFIRMATION cho PENDING và giữ RETURNED. sentiments[{sentiment,count}] nhóm theo overall_sentiment của mỗi bản tóm tắt AI trong kỳ. Khoảng không hợp lệ trả 400.

## Quy tắc theo SRS

| Mã | Điều kiện chấp nhận |
|---|---|
| BR-01 | Giá, thuộc tính và kho thuộc SKU duy nhất. 0 ≤ giá bán ≤ giá gốc. Chặn xóa danh mục hoặc hãng đang có sản phẩm. |
| BR-02 | Kết hợp specs_json theo ngành, khoảng giá SKU, hãng, sắp xếp và phân trang. |
| BR-03 | Giỏ thuộc người dùng, lưu DB. Chặn vượt tồn và cảnh báo thay đổi giá. |
| BR-04 | Một voucher trong hạn, còn lượt, đủ tối thiểu. Giới hạn theo mức trần và tạm tính. |
| BR-05 | COD trừ kho ngay, chờ xác nhận. Online giữ kho 15 phút, hết hạn hủy và trả kho cùng lượt voucher đúng một lần. |
| BR-06 | Chỉ người mua đã COMPLETED đánh giá 1–5 sao, duy nhất theo người, đơn và sản phẩm. |
| BR-07 | Sau commit, tóm tắt bất đồng bộ khi đủ 3 đánh giá hợp lệ và tăng ít nhất 3 từ lần trước hoặc admin yêu cầu làm mới. |
| BR-08 | AI sinh bản nháp. Chỉ thay phần yêu cầu khi tạo lại. Admin chủ động lưu. |
| BR-09 | Phân tách dữ liệu và chỉ thị, loại ký tự điều khiển và chỉ thị giả, làm sạch HTML. |
| BR-10 | Đóng băng địa chỉ, tên sản phẩm, tên biến thể, giá và số lượng trong giao dịch đặt hàng. |
| BR-11 | Xác minh chữ ký, cổng, số tiền, thời hạn và trạng thái trước khi ghi nhận IPN. VNPay dùng HMAC-SHA512. MoMo captureWallet dùng HMAC-SHA256 mặc định. Profile kiểm thử hợp đồng môn học chọn HmacSHA512 cho MoMo. Chỉ chấp nhận thuật toán đã cấu hình. IPN lặp không trừ kho lại. |
| BR-12 | Gemini lỗi cho nhập tay hoặc giữ cache hợp lệ. Dịch vụ ngoài lỗi không ảnh hưởng COD. |

Luồng đơn hợp lệ đi từ PENDING_PAYMENT (IPN thành công) hoặc PENDING_CONFIRMATION (admin) sang CONFIRMED, SHIPPING rồi COMPLETED hoặc RETURNED. Chỉ hai trạng thái chờ được hủy. Các trạng thái cuối không chuyển ngược.
