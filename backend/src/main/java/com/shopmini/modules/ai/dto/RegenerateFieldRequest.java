package com.shopmini.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public record RegenerateFieldRequest(
        @NotBlank(message = "Tên sản phẩm không được để trống")
        String productName,
        String keywords,
        @JsonAlias("tone")
        String toneOfVoice,
        @NotBlank(message = "Tên trường cần tái tạo không được để trống")
        String targetField,
        String currentValue,
        String extraInstruction
) {
}
