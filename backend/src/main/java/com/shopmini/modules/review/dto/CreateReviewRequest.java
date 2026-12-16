package com.shopmini.modules.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReviewRequest(
        String orderCode,
        Long orderId,
        Long productId,
        @NotNull(message = "Số sao đánh giá không được để trống")
        @Min(value = 1, message = "Đánh giá tối thiểu 1 sao")
        @Max(value = 5, message = "Đánh giá tối đa 5 sao")
        Integer rating,
        @NotBlank(message = "Nội dung đánh giá không được để trống")
        @Size(max = 2000, message = "Nội dung đánh giá tối đa 2000 ký tự")
        String comment
) {
}
