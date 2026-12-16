package com.shopmini.modules.review.dto;

import java.time.Instant;

public record ReviewResponse(
        Long id,
        String userName,
        int rating,
        String variantName,
        String comment,
        Instant createdAt
) {
}
