package com.shopmini.modules.catalog.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record BrandResponse(
        Long id,
        String name,
        String slug,
        String logoUrl,
        @JsonProperty("isActive")
        boolean isActive
) {
}
