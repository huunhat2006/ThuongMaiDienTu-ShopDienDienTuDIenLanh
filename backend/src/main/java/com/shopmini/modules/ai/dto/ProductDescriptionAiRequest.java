package com.shopmini.modules.ai.dto;

import jakarta.validation.constraints.NotBlank;

public record ProductDescriptionAiRequest(
        @NotBlank(message = "Tên sản phẩm không được để trống")
        String productName,
        @NotBlank(message = "Danh mục không được để trống")
        String categoryName,
        @NotBlank(message = "Từ khóa kỹ thuật không được để trống")
        String keywords,
        @NotBlank(message = "Phong cách hành văn không được để trống")
        String toneOfVoice
) {
}
