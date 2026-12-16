package com.shopmini.modules.catalog.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @Size(max = 100, message = "Tên danh mục tối đa 100 ký tự")
        String name,
        @Size(max = 120, message = "Slug tối đa 120 ký tự")
        String slug,
        Long parentId,
        @JsonProperty("isActive")
        Boolean isActive
) {
}
