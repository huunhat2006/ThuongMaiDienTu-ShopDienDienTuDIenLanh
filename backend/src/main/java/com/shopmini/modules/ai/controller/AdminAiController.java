package com.shopmini.modules.ai.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.ai.dto.ProductDescriptionAiRequest;
import com.shopmini.modules.ai.dto.RegenerateFieldRequest;
import com.shopmini.modules.ai.dto.RegeneratedFieldResponse;
import com.shopmini.modules.ai.service.AiDescriptionService;
import com.shopmini.modules.ai.service.AiReviewSummaryService;
import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/ai")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAiController {

    private final AiDescriptionService aiDescriptionService;
    private final AiReviewSummaryService aiReviewSummaryService;

    public AdminAiController(
            AiDescriptionService aiDescriptionService,
            AiReviewSummaryService aiReviewSummaryService
    ) {
        this.aiDescriptionService = aiDescriptionService;
        this.aiReviewSummaryService = aiReviewSummaryService;
    }

    @PostMapping({"/products/generate-description", "/generate-description"})
    public ApiResponse<Object> generateDescription(
            @Valid @RequestBody ProductDescriptionAiRequest request
    ) {
        if (StringUtils.hasText(request.regenerateField())) {
            RegenerateFieldRequest fieldReq = new RegenerateFieldRequest(
                    request.productName(),
                    request.keywords(),
                    request.toneOfVoice(),
                    request.regenerateField(),
                    request.currentValue(),
                    request.extraInstruction()
            );
            return ApiResponse.ok(
                    "Tái tạo trường dữ liệu thành công",
                    aiDescriptionService.regenerateField(fieldReq)
            );
        }
        return ApiResponse.ok("Sinh mô tả AI nháp thành công", aiDescriptionService.generateDraft(request));
    }

    @PostMapping({"/products/regenerate-field", "/regenerate-field"})
    public ApiResponse<RegeneratedFieldResponse> regenerateField(
            @Valid @RequestBody RegenerateFieldRequest request
    ) {
        return ApiResponse.ok("Tái tạo trường dữ liệu thành công", aiDescriptionService.regenerateField(request));
    }

    @PostMapping("/products/{productId}/summarize-reviews")
    public ApiResponse<AiReviewSummaryResponse> summarizeProductReviews(@PathVariable Long productId) {
        return ApiResponse.ok(
                "Đã làm mới tóm tắt cảm xúc AI thành công",
                aiReviewSummaryService.refreshSummaryAndReturn(productId, true)
        );
    }
}
