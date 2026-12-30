package com.shopmini.modules.catalog.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;

public record AdminProductRequest(
        @NotBlank(message = "Tên sản phẩm không được để trống")
        @Size(max = 255, message = "Tên sản phẩm tối đa 255 ký tự")
        String name,
        @Size(max = 255, message = "Slug tối đa 255 ký tự")
        String slug,
        @NotNull(message = "Danh mục không được để trống")
        Long categoryId,
        @NotNull(message = "Thương hiệu không được để trống")
        Long brandId,
        String status,
        @Min(value = 0, message = "Thời gian bảo hành phải >= 0")
        Integer warrantyMonths,
        @Size(max = 255)
        String titleSeo,
        String shortDescription,
        String detailedDescription,
        Map<String, Object> specs,
        @Size(max = 10) List<String> images,
        List<String> highlights,
        List<String> suggestedTags,
        String targetAudience,
        @Valid
        List<AdminVariantRequest> variants
) {
}
