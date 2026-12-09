package com.shopmini.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record ProductDescriptionAiResponse(
        @JsonProperty("title_seo") String titleSeo,
        @JsonProperty("short_description") String shortDescription,
        @JsonProperty("detailed_description_html") String detailedDescriptionHtml,
        @JsonProperty("highlights") List<String> highlights,
        @JsonProperty("suggested_tags") List<String> suggestedTags,
        @JsonProperty("target_audience") String targetAudience,
        boolean draft
) {
    public ProductDescriptionAiResponse withSanitizedHtml(String cleanHtml) {
        return new ProductDescriptionAiResponse(
                titleSeo, shortDescription, cleanHtml, highlights, suggestedTags, targetAudience, true
        );
    }
}
