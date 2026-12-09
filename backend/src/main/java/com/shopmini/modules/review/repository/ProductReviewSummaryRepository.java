package com.shopmini.modules.review.repository;

import com.shopmini.modules.review.entity.ProductReviewSummary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProductReviewSummaryRepository extends JpaRepository<ProductReviewSummary, Long> {
    Optional<ProductReviewSummary> findByProductId(Long productId);
}
