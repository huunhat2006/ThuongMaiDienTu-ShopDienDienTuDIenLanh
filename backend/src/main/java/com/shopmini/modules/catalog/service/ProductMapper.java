package com.shopmini.modules.catalog.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.modules.catalog.dto.ProductResponse;
import com.shopmini.modules.catalog.dto.ProductVariantResponse;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.entity.ProductVariant;
import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
import com.shopmini.modules.review.entity.ProductReviewSummary;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class ProductMapper {

    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {
    };
    private static final TypeReference<List<String>> LIST_TYPE = new TypeReference<>() {
    };

    private final ObjectMapper objectMapper;

    public ProductMapper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public ProductResponse toProductResponse(
            Product product,
            List<ProductVariant> variants,
            double avgRating,
            long reviewCount,
            long soldCount
    ) {
        List<ProductVariantResponse> variantResponses = variants.stream()
                .map(this::toVariantResponse)
                .toList();

        boolean hasFlashDiscount = variants.stream().anyMatch(v ->
                v.getOriginalPrice() != null
                        && v.getSalePrice() != null
                        && v.getOriginalPrice().compareTo(BigDecimal.ZERO) > 0
                        && v.getSalePrice().multiply(BigDecimal.valueOf(100))
                        .divide(v.getOriginalPrice(), 0, RoundingMode.HALF_UP)
                        .intValue() <= 90
        );

        long flashTotal = 25L;
        long flashSold = Math.min(22L, Math.max(8L, soldCount % 23L));

        return new ProductResponse(
                product.getId(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getBrand().getId(),
                product.getBrand().getName(),
                product.getName(),
                product.getSlug(),
                product.getTitleSeo(),
                product.getShortDescription(),
                product.getDetailedDescription(),
                product.getWarrantyMonths(),
                product.isActive() ? "ACTIVE" : "HIDDEN",
                reviewCount > 0 ? Math.round(avgRating * 10.0) / 10.0 : 5.0,
                reviewCount,
                soldCount,
                hasFlashDiscount,
                flashSold,
                flashTotal,
                parseMap(product.getSpecsJson()),
                ProductImageHelper.buildGallery(
                        product.getCategory().getId(),
                        product.getBrand().getName(),
                        product.getName()
                ),
                variantResponses
        );
    }

    public ProductVariantResponse toVariantResponse(ProductVariant variant) {
        return new ProductVariantResponse(
                variant.getId(),
                variant.getProduct().getId(),
                variant.getSkuCode(),
                variant.getVariantName(),
                parseMap(variant.getAttributesJson()),
                variant.getOriginalPrice(),
                variant.getSalePrice(),
                variant.getStockQuantity()
        );
    }

    public AiReviewSummaryResponse toAiSummaryResponse(
            ProductReviewSummary summary,
            String productName,
            long visibleReviewCount
    ) {
        if (summary == null) {
            return AiReviewSummaryResponse.unavailable(visibleReviewCount);
        }
        return new AiReviewSummaryResponse(
                summary.getProductId(),
                productName,
                true,
                summary.getAnalyzedReviewCount(),
                summary.getPositivePercent(),
                summary.getNeutralPercent(),
                summary.getNegativePercent(),
                summary.getOverallSentiment(),
                parseStringList(summary.getProsJson()),
                parseStringList(summary.getConsJson()),
                summary.getSummaryText(),
                null,
                summary.getLastUpdatedAt()
        );
    }

    public Map<String, Object> parseMap(String json) {
        if (json == null || json.isBlank()) {
            return new LinkedHashMap<>();
        }
        try {
            return objectMapper.readValue(json, MAP_TYPE);
        } catch (Exception ex) {
            return Collections.emptyMap();
        }
    }

    public List<String> parseStringList(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, LIST_TYPE);
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }

    public String writeJson(Object value, String fallback) {
        if (value == null) {
            return fallback;
        }
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            return fallback;
        }
    }
}
