package com.shopmini.modules.review.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.ai.service.AiReviewSummaryService;
import com.shopmini.modules.review.dto.AdminReviewResponse;
import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
import com.shopmini.modules.review.dto.ReviewVisibilityRequest;
import com.shopmini.modules.review.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/reviews")
@PreAuthorize("hasRole('ADMIN')")
public class AdminReviewController {

    private final ReviewService reviewService;
    private final AiReviewSummaryService aiReviewSummaryService;

    public AdminReviewController(
            ReviewService reviewService,
            AiReviewSummaryService aiReviewSummaryService
    ) {
        this.reviewService = reviewService;
        this.aiReviewSummaryService = aiReviewSummaryService;
    }

    @GetMapping
    public ApiResponse<List<AdminReviewResponse>> getAllReviews() {
        return ApiResponse.ok(reviewService.getAllAdminReviews());
    }

    @PatchMapping("/{reviewId}/visibility")
    public ApiResponse<AdminReviewResponse> toggleVisibility(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewVisibilityRequest request
    ) {
        return ApiResponse.ok(
                "Cập nhật hiển thị đánh giá thành công",
                reviewService.updateReviewVisibility(reviewId, request.isVisible())
        );
    }

    @GetMapping("/summaries")
    public ApiResponse<List<AiReviewSummaryResponse>> getAiSummaries() {
        return ApiResponse.ok(reviewService.getAllAiSummaries());
    }

    @PostMapping("/products/{productId}/ai-summary/refresh")
    public ApiResponse<AiReviewSummaryResponse> refreshSummary(@PathVariable Long productId) {
        return ApiResponse.ok(
                "Đã làm mới tóm tắt cảm xúc AI thành công",
                aiReviewSummaryService.refreshSummaryAndReturn(productId, true)
        );
    }
}
