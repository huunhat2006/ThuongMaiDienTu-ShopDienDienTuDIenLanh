# Mục lục đặc tả và kế hoạch Shop Mini

Mỗi chức năng có hai tệp cùng tên. Mở **Spec** để xem tác nhân, điểm vào và tiêu chí nghiệm thu. Mở **Plan** để xem checklist, mã nguồn liên quan và cách kiểm tra lại.

Ngày trong tên tệp là **ngày phân bổ công việc**. Lịch gồm 63 chức năng trong 22 ngày liên tiếp từ 09 đến 30/12/2026. Mỗi ngày có 2 hoặc 3 chức năng. Một cặp Spec và Plan được tính là một chức năng.

[Kiến trúc](../ARCHITECTURE.md) · [Hợp đồng API](../API_CONTRACT.md) · [Kiểm thử](HARNESS.md) · [Báo cáo](REVIEW_AND_REFACTOR.md)

## Tài khoản và địa chỉ

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 09-12-2026 | Đăng ký tài khoản | [Spec](spec/09-12-2026Register.md) | [Plan](plan/09-12-2026Register.md) | FR-AUTH-01 |
| 09-12-2026 | Đăng nhập và khóa tạm thời | [Spec](spec/09-12-2026Login.md) | [Plan](plan/09-12-2026Login.md) | FR-AUTH-01 |
| 10-12-2026 | Cấp lại phiên bằng refresh token | [Spec](spec/10-12-2026RefreshToken.md) | [Plan](plan/10-12-2026RefreshToken.md) | FR-AUTH-01 |
| 10-12-2026 | Đăng xuất | [Spec](spec/10-12-2026Logout.md) | [Plan](plan/10-12-2026Logout.md) | FR-AUTH-01 |
| 10-12-2026 | Kiểm soát quyền truy cập | [Spec](spec/10-12-2026RouteGuard.md) | [Plan](plan/10-12-2026RouteGuard.md) | FR-AUTH-01 |
| 11-12-2026 | Cập nhật hồ sơ cá nhân | [Spec](spec/11-12-2026UpdateProfile.md) | [Plan](plan/11-12-2026UpdateProfile.md) | FR-AUTH-02 |
| 11-12-2026 | Đổi mật khẩu | [Spec](spec/11-12-2026ChangePassword.md) | [Plan](plan/11-12-2026ChangePassword.md) | FR-AUTH-02 |
| 11-12-2026 | Thêm địa chỉ nhận hàng | [Spec](spec/11-12-2026AddAddress.md) | [Plan](plan/11-12-2026AddAddress.md) | FR-AUTH-02 |
| 12-12-2026 | Chỉnh sửa địa chỉ nhận hàng | [Spec](spec/12-12-2026UpdateAddress.md) | [Plan](plan/12-12-2026UpdateAddress.md) | FR-AUTH-02 · `BR-10` |
| 12-12-2026 | Chọn địa chỉ mặc định | [Spec](spec/12-12-2026SetDefaultAddress.md) | [Plan](plan/12-12-2026SetDefaultAddress.md) | FR-AUTH-02 |
| 12-12-2026 | Xóa địa chỉ nhận hàng | [Spec](spec/12-12-2026DeleteAddress.md) | [Plan](plan/12-12-2026DeleteAddress.md) | FR-AUTH-02 · `BR-10` |

## Danh mục, thương hiệu và sản phẩm

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 13-12-2026 | Thêm danh mục | [Spec](spec/13-12-2026AddCategory.md) | [Plan](plan/13-12-2026AddCategory.md) | FR-PROD-01 |
| 13-12-2026 | Chỉnh sửa danh mục | [Spec](spec/13-12-2026UpdateCategory.md) | [Plan](plan/13-12-2026UpdateCategory.md) | FR-PROD-01 |
| 13-12-2026 | Xóa danh mục | [Spec](spec/13-12-2026DeleteCategory.md) | [Plan](plan/13-12-2026DeleteCategory.md) | FR-PROD-01 · `BR-01` · `TC-01` |
| 14-12-2026 | Thêm thương hiệu | [Spec](spec/14-12-2026AddBrand.md) | [Plan](plan/14-12-2026AddBrand.md) | FR-PROD-01 |
| 14-12-2026 | Chỉnh sửa thương hiệu | [Spec](spec/14-12-2026UpdateBrand.md) | [Plan](plan/14-12-2026UpdateBrand.md) | FR-PROD-01 |
| 14-12-2026 | Xóa thương hiệu | [Spec](spec/14-12-2026DeleteBrand.md) | [Plan](plan/14-12-2026DeleteBrand.md) | FR-PROD-01 · `BR-01` · `TC-01` |
| 15-12-2026 | Thêm sản phẩm | [Spec](spec/15-12-2026AddProduct.md) | [Plan](plan/15-12-2026AddProduct.md) | FR-PROD-02 · `BR-01` · `BR-08` · `TC-01` |
| 15-12-2026 | Chỉnh sửa sản phẩm | [Spec](spec/15-12-2026UpdateProduct.md) | [Plan](plan/15-12-2026UpdateProduct.md) | FR-PROD-02 · `BR-01` · `BR-09` |
| 15-12-2026 | Xóa sản phẩm | [Spec](spec/15-12-2026DeleteProduct.md) | [Plan](plan/15-12-2026DeleteProduct.md) | FR-PROD-02 · `BR-01` · `BR-10` |
| 16-12-2026 | Thêm biến thể SKU | [Spec](spec/16-12-2026AddVariant.md) | [Plan](plan/16-12-2026AddVariant.md) | FR-PROD-02 · `BR-01` · `TC-01` |
| 16-12-2026 | Cập nhật biến thể SKU | [Spec](spec/16-12-2026UpdateVariant.md) | [Plan](plan/16-12-2026UpdateVariant.md) | FR-PROD-02 · `BR-01` · `BR-03` · `TC-01` |
| 16-12-2026 | Xóa biến thể SKU | [Spec](spec/16-12-2026DeleteVariant.md) | [Plan](plan/16-12-2026DeleteVariant.md) | FR-PROD-02 · `BR-01` · `BR-03` · `BR-10` |
| 17-12-2026 | Tra cứu sản phẩm quản trị | [Spec](spec/17-12-2026ListAdminProducts.md) | [Plan](plan/17-12-2026ListAdminProducts.md) | FR-PROD-02 |
| 17-12-2026 | Đổi trạng thái hiển thị sản phẩm | [Spec](spec/17-12-2026ChangeProductStatus.md) | [Plan](plan/17-12-2026ChangeProductStatus.md) | FR-PROD-02 · `BR-08` |

## Cửa hàng và giỏ hàng

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 17-12-2026 | Hiển thị trang chủ cửa hàng | [Spec](spec/17-12-2026HomePage.md) | [Plan](plan/17-12-2026HomePage.md) | FR-PROD-03 |
| 18-12-2026 | Tìm kiếm và phân trang sản phẩm | [Spec](spec/18-12-2026SearchProducts.md) | [Plan](plan/18-12-2026SearchProducts.md) | FR-PROD-03 · `BR-02` · `TC-02` |
| 18-12-2026 | Lọc theo thông số kỹ thuật | [Spec](spec/18-12-2026FilterProducts.md) | [Plan](plan/18-12-2026FilterProducts.md) | FR-PROD-03 · `BR-02` · `TC-02` |
| 19-12-2026 | Xem chi tiết sản phẩm | [Spec](spec/19-12-2026ViewProductDetail.md) | [Plan](plan/19-12-2026ViewProductDetail.md) | FR-PROD-03 · `BR-02` · `BR-09` |
| 19-12-2026 | Chọn biến thể sản phẩm | [Spec](spec/19-12-2026SelectVariant.md) | [Plan](plan/19-12-2026SelectVariant.md) | FR-PROD-02 · `BR-01` · `TC-01` |
| 19-12-2026 | Xem đánh giá sản phẩm | [Spec](spec/19-12-2026ViewReviews.md) | [Plan](plan/19-12-2026ViewReviews.md) | FR-REV-AI-01 · `BR-06` · `BR-07` |
| 20-12-2026 | Xem giỏ hàng đã đồng bộ | [Spec](spec/20-12-2026ViewCart.md) | [Plan](plan/20-12-2026ViewCart.md) | FR-ORD-01 · `BR-03` |
| 20-12-2026 | Thêm SKU vào giỏ hàng | [Spec](spec/20-12-2026AddCartItem.md) | [Plan](plan/20-12-2026AddCartItem.md) | FR-ORD-01 · `BR-03` |
| 20-12-2026 | Đổi số lượng trong giỏ | [Spec](spec/20-12-2026UpdateCartItem.md) | [Plan](plan/20-12-2026UpdateCartItem.md) | FR-ORD-01 · `BR-03` |
| 21-12-2026 | Xóa một dòng khỏi giỏ hàng | [Spec](spec/21-12-2026RemoveCartItem.md) | [Plan](plan/21-12-2026RemoveCartItem.md) | FR-ORD-01 · `BR-03` |

## Voucher và đặt hàng

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 21-12-2026 | Tạo mã giảm giá | [Spec](spec/21-12-2026AddVoucher.md) | [Plan](plan/21-12-2026AddVoucher.md) | FR-ORD-02 · `BR-04` |
| 21-12-2026 | Chỉnh sửa mã giảm giá | [Spec](spec/21-12-2026UpdateVoucher.md) | [Plan](plan/21-12-2026UpdateVoucher.md) | FR-ORD-02 · `BR-04` |
| 22-12-2026 | Xóa mã giảm giá | [Spec](spec/22-12-2026DeleteVoucher.md) | [Plan](plan/22-12-2026DeleteVoucher.md) | FR-ORD-02 · `BR-04` |
| 22-12-2026 | Áp dụng voucher khi thanh toán | [Spec](spec/22-12-2026ApplyVoucher.md) | [Plan](plan/22-12-2026ApplyVoucher.md) | FR-ORD-02 · `BR-04` · `TC-03` |
| 22-12-2026 | Xác nhận thông tin trước khi đặt hàng | [Spec](spec/22-12-2026Checkout.md) | [Plan](plan/22-12-2026Checkout.md) | FR-ORD-03 · `BR-03` · `BR-04` · `BR-10` |
| 23-12-2026 | Đặt hàng thanh toán khi nhận | [Spec](spec/23-12-2026PlaceCodOrder.md) | [Plan](plan/23-12-2026PlaceCodOrder.md) | FR-ORD-03 · `BR-04` · `BR-05` · `BR-10` · `BR-12` · `TC-03` |
| 23-12-2026 | Tạo giao dịch VNPay | [Spec](spec/23-12-2026CreateVnpayPayment.md) | [Plan](plan/23-12-2026CreateVnpayPayment.md) | FR-ORD-03 · `BR-05` · `BR-10` · `BR-11` · `TC-04` |
| 23-12-2026 | Tạo giao dịch MoMo | [Spec](spec/23-12-2026CreateMomoPayment.md) | [Plan](plan/23-12-2026CreateMomoPayment.md) | FR-ORD-03 · `BR-05` · `BR-10` · `BR-11` · `TC-04` |

## Xác nhận thanh toán và quản lý đơn

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 24-12-2026 | Xác nhận IPN từ VNPay | [Spec](spec/24-12-2026VnpayIpn.md) | [Plan](plan/24-12-2026VnpayIpn.md) | FR-ORD-03 · `BR-05` · `BR-11` · `TC-04` |
| 24-12-2026 | Xác nhận IPN từ MoMo | [Spec](spec/24-12-2026MomoIpn.md) | [Plan](plan/24-12-2026MomoIpn.md) | FR-ORD-03 · `BR-05` · `BR-11` · `TC-04` |
| 24-12-2026 | Tra cứu kết quả thanh toán | [Spec](spec/24-12-2026PaymentResult.md) | [Plan](plan/24-12-2026PaymentResult.md) | FR-ORD-03 · `BR-11` |
| 25-12-2026 | Hủy tự động đơn online quá hạn | [Spec](spec/25-12-2026ExpireOnlineOrder.md) | [Plan](plan/25-12-2026ExpireOnlineOrder.md) | FR-ORD-03 · `BR-04` · `BR-05` · `TC-05` |
| 25-12-2026 | Xem lịch sử đơn mua | [Spec](spec/25-12-2026ViewOrderHistory.md) | [Plan](plan/25-12-2026ViewOrderHistory.md) | FR-ORD-04 |
| 25-12-2026 | Xem chi tiết đơn mua | [Spec](spec/25-12-2026ViewOrderDetail.md) | [Plan](plan/25-12-2026ViewOrderDetail.md) | FR-ORD-04 · `BR-10` · `TC-03` |
| 26-12-2026 | Khách hàng hủy đơn | [Spec](spec/26-12-2026CancelOrder.md) | [Plan](plan/26-12-2026CancelOrder.md) | FR-ORD-04 · `BR-04` · `BR-05` |
| 26-12-2026 | Tra cứu đơn hàng quản trị | [Spec](spec/26-12-2026ListAdminOrders.md) | [Plan](plan/26-12-2026ListAdminOrders.md) | FR-ORD-04 · `BR-10` |
| 26-12-2026 | Chuyển trạng thái đơn hàng | [Spec](spec/26-12-2026UpdateOrderStatus.md) | [Plan](plan/26-12-2026UpdateOrderStatus.md) | FR-ORD-04 · `BR-05` · `BR-11` |

## Đánh giá và trợ lý AI

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 27-12-2026 | Gửi đánh giá sau mua | [Spec](spec/27-12-2026SubmitReview.md) | [Plan](plan/27-12-2026SubmitReview.md) | FR-REV-AI-01 · `BR-06` · `BR-07` · `TC-07` |
| 27-12-2026 | Ẩn hoặc hiện đánh giá | [Spec](spec/27-12-2026ModerateReview.md) | [Plan](plan/27-12-2026ModerateReview.md) | FR-REV-AI-01 · `BR-06` · `BR-07` |
| 27-12-2026 | Tổng hợp đánh giá tự động | [Spec](spec/27-12-2026SummarizeReviews.md) | [Plan](plan/27-12-2026SummarizeReviews.md) | FR-REV-AI-02 · `BR-07` · `BR-09` · `BR-12` · `TC-07` · `TC-08` |
| 28-12-2026 | Làm mới tóm tắt AI theo yêu cầu | [Spec](spec/28-12-2026RefreshReviewSummary.md) | [Plan](plan/28-12-2026RefreshReviewSummary.md) | FR-REV-AI-02 · `BR-07` · `BR-12` · `TC-07` · `TC-08` |
| 28-12-2026 | Sinh mô tả sản phẩm bằng AI | [Spec](spec/28-12-2026GenerateProductDescription.md) | [Plan](plan/28-12-2026GenerateProductDescription.md) | FR-DESC-AI-01 · `BR-08` · `BR-09` · `BR-12` · `TC-06` · `TC-08` |
| 28-12-2026 | Tạo lại một trường mô tả | [Spec](spec/28-12-2026RegenerateDescriptionField.md) | [Plan](plan/28-12-2026RegenerateDescriptionField.md) | FR-DESC-AI-02 · `BR-08` · `BR-09` · `BR-12` · `TC-06` · `TC-08` |

## Báo cáo quản trị

| Ngày | Chức năng | Đặc tả | Kế hoạch | Tham chiếu |
|---|---|---|---|---|
| 29-12-2026 | Xem chỉ số tổng quan quản trị | [Spec](spec/29-12-2026DashboardKpis.md) | [Plan](plan/29-12-2026DashboardKpis.md) | Dashboard |
| 29-12-2026 | Biểu đồ đường doanh thu và số đơn | [Spec](spec/29-12-2026RevenueTrend.md) | [Plan](plan/29-12-2026RevenueTrend.md) | Dashboard · `BR-10` |
| 29-12-2026 | Biểu đồ cột doanh số theo danh mục | [Spec](spec/29-12-2026CategorySales.md) | [Plan](plan/29-12-2026CategorySales.md) | Dashboard · `BR-10` |
| 30-12-2026 | Biểu đồ tỷ trọng trạng thái đơn hàng | [Spec](spec/30-12-2026OrderStatusChart.md) | [Plan](plan/30-12-2026OrderStatusChart.md) | Dashboard |
| 30-12-2026 | Biểu đồ tỷ trọng cảm xúc AI | [Spec](spec/30-12-2026SentimentChart.md) | [Plan](plan/30-12-2026SentimentChart.md) | Dashboard · `BR-07` |
