package com.shopmini.modules.catalog.dto;

import jakarta.validation.constraints.NotBlank;

public record ProductStatusRequest(
        @NotBlank(message = "Trạng thái không được để trống")
        String status
) {
}
