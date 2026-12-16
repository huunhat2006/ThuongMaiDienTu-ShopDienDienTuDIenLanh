package com.shopmini.modules.catalog.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record CategoryResponse(
        Long id,
        String name,
        String slug,
        Long parentId,
        @JsonProperty("isActive")
        boolean isActive,
        long count
) {
}
