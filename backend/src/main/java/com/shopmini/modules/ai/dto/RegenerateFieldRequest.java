package com.shopmini.modules.ai.dto;

import jakarta.validation.constraints.NotBlank;

public record RegenerateFieldRequest(
        @NotBlank(message = "Tên sản phẩm không được để trống")
        String productName,
        @NotBlank(message = "Từ khóa kỹ thuật không được để trống")
        String keywords,
        @NotBlank(message = "Phong cách hành văn không được để trống")
        String toneOfVoice,
        @NotBlank(message = "Tên trường cần tái tạo không được để trống")
        String targetField,
        String currentValue,
        String extraInstruction
) {
}
