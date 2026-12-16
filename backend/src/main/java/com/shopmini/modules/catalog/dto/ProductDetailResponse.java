package com.shopmini.modules.catalog.dto;

import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
import com.shopmini.modules.review.dto.ReviewResponse;

import java.util.List;

public record ProductDetailResponse(
        ProductResponse product,
        AiReviewSummaryResponse aiReviewSummary,
        List<ReviewResponse> reviews
) {
}
