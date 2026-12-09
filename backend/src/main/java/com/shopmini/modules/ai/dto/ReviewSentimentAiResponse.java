package com.shopmini.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record ReviewSentimentAiResponse(
        @JsonProperty("total_reviews_analyzed") int totalReviewsAnalyzed,
        @JsonProperty("sentiment_breakdown") SentimentBreakdown sentimentBreakdown,
        @JsonProperty("overall_sentiment") String overallSentiment,
        @JsonProperty("pros") List<String> pros,
        @JsonProperty("cons") List<String> cons,
        @JsonProperty("summary_text") String summaryText
) {
    public record SentimentBreakdown(
            @JsonProperty("positive_percent") int positivePercent,
            @JsonProperty("neutral_percent") int neutralPercent,
            @JsonProperty("negative_percent") int negativePercent
    ) {
    }
}
