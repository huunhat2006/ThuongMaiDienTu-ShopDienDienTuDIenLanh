package com.shopmini.modules.review.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AiReviewSummaryResponse(
        Long productId,
        String productName,
        boolean aiSummaryAvailable,
        int totalReviewsAnalyzed,
        Integer positivePercent,
        Integer neutralPercent,
        Integer negativePercent,
        String overallSentiment,
        List<String> pros,
        List<String> cons,
        String summaryText,
        String message,
        Instant lastUpdatedAt
) {
    public static AiReviewSummaryResponse unavailable(long totalReviews) {
        return new AiReviewSummaryResponse(
                null,
                null,
                false,
                (int) totalReviews,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                "Chưa đủ dữ liệu đánh giá để AI tổng hợp (cần tối thiểu 3 đánh giá xác thực).",
                null
        );
    }
}
