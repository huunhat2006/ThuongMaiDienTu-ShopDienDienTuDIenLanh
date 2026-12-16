package com.shopmini.modules.review.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;

public record ReviewVisibilityRequest(
        @JsonProperty("isVisible")
        @NotNull(message = "Trạng thái hiển thị không được để trống")
        Boolean isVisible
) {
}
