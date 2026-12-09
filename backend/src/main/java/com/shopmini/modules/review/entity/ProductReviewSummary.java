package com.shopmini.modules.review.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(name = "product_review_summaries")
public class ProductReviewSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false, unique = true)
    private Long productId;

    @Column(name = "analyzed_review_count", nullable = false)
    private int analyzedReviewCount;

    @Column(name = "positive_percent", nullable = false)
    private int positivePercent;

    @Column(name = "neutral_percent", nullable = false)
    private int neutralPercent;

    @Column(name = "negative_percent", nullable = false)
    private int negativePercent;

    @Column(name = "overall_sentiment", nullable = false, length = 30)
    private String overallSentiment;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "pros_json", nullable = false, columnDefinition = "json")
    private String prosJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "cons_json", nullable = false, columnDefinition = "json")
    private String consJson;

    @Column(name = "summary_text", nullable = false, columnDefinition = "TEXT")
    private String summaryText;

    @Column(name = "last_updated_at", nullable = false)
    private Instant lastUpdatedAt = Instant.now();

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
    public int getAnalyzedReviewCount() { return analyzedReviewCount; }
    public void setAnalyzedReviewCount(int analyzedReviewCount) { this.analyzedReviewCount = analyzedReviewCount; }
    public int getPositivePercent() { return positivePercent; }
    public void setPositivePercent(int positivePercent) { this.positivePercent = positivePercent; }
    public int getNeutralPercent() { return neutralPercent; }
    public void setNeutralPercent(int neutralPercent) { this.neutralPercent = neutralPercent; }
    public int getNegativePercent() { return negativePercent; }
    public void setNegativePercent(int negativePercent) { this.negativePercent = negativePercent; }
    public String getOverallSentiment() { return overallSentiment; }
    public void setOverallSentiment(String overallSentiment) { this.overallSentiment = overallSentiment; }
    public String getProsJson() { return prosJson; }
    public void setProsJson(String prosJson) { this.prosJson = prosJson; }
    public String getConsJson() { return consJson; }
    public void setConsJson(String consJson) { this.consJson = consJson; }
    public String getSummaryText() { return summaryText; }
    public void setSummaryText(String summaryText) { this.summaryText = summaryText; }
    public Instant getLastUpdatedAt() { return lastUpdatedAt; }
    public void setLastUpdatedAt(Instant lastUpdatedAt) { this.lastUpdatedAt = lastUpdatedAt; }
}
