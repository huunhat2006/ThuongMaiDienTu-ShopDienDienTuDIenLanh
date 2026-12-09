package com.shopmini.modules.ai.service;

import com.shopmini.modules.ai.dto.ProductDescriptionAiRequest;
import com.shopmini.modules.ai.dto.ProductDescriptionAiResponse;
import com.shopmini.modules.ai.dto.RegenerateFieldRequest;
import com.shopmini.modules.ai.dto.RegeneratedFieldResponse;
import com.shopmini.modules.ai.dto.ReviewSentimentAiResponse;

import java.util.List;

/**
 * Giao diện chuẩn tích hợp AI (Adapter/Strategy Pattern - SRS 7.4).
 * Cho phép hoán đổi model/nhà cung cấp AI qua application.yml mà không sửa nghiệp vụ lõi.
 */
public interface AiIntegrationService {

    ProductDescriptionAiResponse generateProductDescription(ProductDescriptionAiRequest request);

    RegeneratedFieldResponse regenerateDescriptionField(RegenerateFieldRequest request);

    ReviewSentimentAiResponse summarizeProductReviews(String productName, List<String> sanitizedReviews);
}
