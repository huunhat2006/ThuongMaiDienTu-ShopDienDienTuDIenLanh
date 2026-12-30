package com.shopmini.modules.catalog.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record CategoryResponse(
        Long id,
        String name,
        String slug,
        Long parentId,
        @JsonProperty("isActive")
        boolean isActive,
        long count,
        List<String> filterKeys
) {
    public CategoryResponse(Long id, String name, String slug, Long parentId, boolean isActive, long count) {
        this(id, name, slug, parentId, isActive, count, List.of());
    }
}
