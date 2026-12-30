# Sinh mô tả sản phẩm bằng AI

**Đặc tả** · 28-12-2026 · FR-DESC-AI-01 · `BR-08` · `BR-09` · `BR-12` · `TC-06` · `TC-08`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên nhập productName, categoryName, specsJson, keywords và toneOfVoice. Ba giọng văn là CHUYEN_NGHIEP, THAN_THIEN và KICH_THICH_MUA.

## Điểm vào

- `POST /api/v1/admin/ai/products/generate-description`

## Tiêu chí nghiệm thu

1. Bản nháp gồm title_seo, short_description, detailed_description_html, highlights, suggested_tags và target_audience. Chỉ khi admin áp dụng, dữ liệu mới đi vào biểu mẫu DRAFT. Lưu sản phẩm là bước riêng.
2. Lọc chỉ thị giả, kiểm tra schema và làm sạch HTML. Với 429, 5xx hoặc timeout, thử lại tối đa hai lần sau 1 và 2 giây. Nếu vẫn lỗi hoặc thiếu khóa, admin có thể nhập tay.

[Kế hoạch thực hiện](../plan/28-12-2026GenerateProductDescription.md) · [Mục lục](../README.md)
