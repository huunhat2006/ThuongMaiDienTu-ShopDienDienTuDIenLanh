package com.shopmini.modules.catalog.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;

public record BrandRequest(
        @Size(max = 100, message = "Tên thương hiệu tối đa 100 ký tự")
        String name,
        @Size(max = 120, message = "Slug tối đa 120 ký tự")
        String slug,
        @Size(max = 255, message = "Logo URL tối đa 255 ký tự")
        String logoUrl,
        @JsonProperty("isActive")
        Boolean isActive
) {
}
