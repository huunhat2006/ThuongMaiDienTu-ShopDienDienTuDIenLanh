package com.shopmini.modules.ai.service;

import com.shopmini.modules.ai.dto.ProductDescriptionAiRequest;
import com.shopmini.modules.ai.dto.ProductDescriptionAiResponse;
import com.shopmini.modules.ai.dto.RegenerateFieldRequest;
import com.shopmini.modules.ai.dto.RegeneratedFieldResponse;
import org.springframework.stereotype.Service;

/**
 * Nghiệp vụ AI 1: Sinh mô tả nháp (Draft) cho Admin, không tự ghi đè vào bảng products (BR-08).
 */
@Service
public class AiDescriptionService {

    private final AiIntegrationService aiIntegrationService;

    public AiDescriptionService(AiIntegrationService aiIntegrationService) {
        this.aiIntegrationService = aiIntegrationService;
    }

    public ProductDescriptionAiResponse generateDraft(ProductDescriptionAiRequest request) {
        return aiIntegrationService.generateProductDescription(request);
    }

    public RegeneratedFieldResponse regenerateField(RegenerateFieldRequest request) {
        return aiIntegrationService.regenerateDescriptionField(request);
    }
}
