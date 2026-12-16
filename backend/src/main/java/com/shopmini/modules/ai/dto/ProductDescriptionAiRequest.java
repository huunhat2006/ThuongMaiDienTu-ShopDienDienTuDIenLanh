package com.shopmini.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public record ProductDescriptionAiRequest(
        @NotBlank(message = "Tên sản phẩm không được để trống")
        String productName,
        String categoryName,
        Object specsJson,
        String keywords,
        @JsonAlias("tone")
        String toneOfVoice,
        String regenerateField,
        String currentValue,
        String extraInstruction
) {
}
