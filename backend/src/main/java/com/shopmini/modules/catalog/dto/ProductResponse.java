package com.shopmini.modules.catalog.dto;

import java.util.List;
import java.util.Map;

public record ProductResponse(
        Long id,
        Long categoryId,
        String categoryName,
        Long brandId,
        String brandName,
        String name,
        String slug,
        String titleSeo,
        String shortDescription,
        String detailedDescription,
        int warrantyMonths,
        String status,
        double rating,
        long reviewCount,
        long soldCount,
        boolean isFlashSale,
        long flashSold,
        long flashTotal,
        Map<String, Object> specs,
        List<String> images,
        List<String> highlights,
        List<String> suggestedTags,
        String targetAudience,
        List<ProductVariantResponse> variants
) {
}
