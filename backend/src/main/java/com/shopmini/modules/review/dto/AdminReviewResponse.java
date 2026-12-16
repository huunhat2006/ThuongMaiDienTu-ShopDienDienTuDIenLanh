package com.shopmini.modules.review.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;

public record AdminReviewResponse(
        Long id,
        Long productId,
        String productName,
        Long userId,
        String userName,
        int rating,
        String comment,
        @JsonProperty("isVisible")
        boolean isVisible,
        Instant createdAt
) {
}
