package com.shopmini.modules.ai.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.ai.dto.ProductDescriptionAiRequest;
import com.shopmini.modules.ai.dto.ProductDescriptionAiResponse;
import com.shopmini.modules.ai.dto.RegenerateFieldRequest;
import com.shopmini.modules.ai.dto.RegeneratedFieldResponse;
import com.shopmini.modules.ai.service.AiDescriptionService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/ai")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAiController {

    private final AiDescriptionService aiDescriptionService;

    public AdminAiController(AiDescriptionService aiDescriptionService) {
        this.aiDescriptionService = aiDescriptionService;
    }

    @PostMapping("/products/generate-description")
    public ApiResponse<ProductDescriptionAiResponse> generateDescription(
            @Valid @RequestBody ProductDescriptionAiRequest request
    ) {
        return ApiResponse.ok("Sinh mô tả AI nháp thành công", aiDescriptionService.generateDraft(request));
    }

    @PostMapping("/products/regenerate-field")
    public ApiResponse<RegeneratedFieldResponse> regenerateField(
            @Valid @RequestBody RegenerateFieldRequest request
    ) {
        return ApiResponse.ok("Tái tạo trường dữ liệu thành công", aiDescriptionService.regenerateField(request));
    }
}
