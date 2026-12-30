# Tạo lại một trường mô tả

**Đặc tả** · 28-12-2026 · FR-DESC-AI-02 · `BR-08` · `BR-09` · `BR-12` · `TC-06` · `TC-08`

**Tác nhân** · Quản trị viên có ROLE_ADMIN

Quản trị viên chọn targetField trên bản nháp, gửi currentValue cùng productName, keywords, toneOfVoice và extraInstruction nếu có.

## Điểm vào

- `POST /api/v1/admin/ai/products/regenerate-field`

## Tiêu chí nghiệm thu

1. Chỉ thay trường được yêu cầu. highlights và suggested_tags nhận list_value, các trường văn bản nhận text_value. Làm sạch detailed_description_html trước khi xem trước.
2. Từ chối khóa ngoài danh sách cho phép, field_name không trùng yêu cầu hoặc dữ liệu sai kiểu. Giữ nguyên các trường khác đã được admin chỉnh tay.

[Kế hoạch thực hiện](../plan/28-12-2026RegenerateDescriptionField.md) · [Mục lục](../README.md)
