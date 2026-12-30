package com.shopmini.modules.review.repository;

import com.shopmini.modules.review.entity.Review;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("select count(r) from Review r where r.productId = ?1 and r.isVisible = true and length(trim(r.comment)) >= 5")
    int countValid(Long productId);

    @Query("select r from Review r where r.productId = ?1 and r.isVisible = true and length(trim(r.comment)) >= 5 order by r.createdAt desc, r.id desc")
    List<Review> findByProductIdAndIsVisibleTrueOrderByCreatedAtDesc(Long productId, Pageable pageable);

    long countByProductIdAndIsVisibleTrue(Long productId);

    boolean existsByUserIdAndOrderIdAndProductId(Long userId, Long orderId, Long productId);

    List<Review> findAllByOrderByCreatedAtDesc();

    @Query("SELECT r.productId FROM Review r WHERE r.userId = :userId AND r.orderId = :orderId")
    List<Long> findReviewedProductIdsByUserIdAndOrderId(@Param("userId") Long userId, @Param("orderId") Long orderId);

    @Query("SELECT r.orderId, r.productId FROM Review r WHERE r.userId = :userId AND r.orderId IN :orderIds")
    List<Object[]> findReviewedPairsByUserIdAndOrderIds(
            @Param("userId") Long userId,
            @Param("orderIds") Collection<Long> orderIds
    );

    @Query(value = """
            SELECT r.product_id, COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(*) AS review_count
            FROM reviews r
            WHERE r.is_visible = TRUE AND r.product_id IN :productIds
            GROUP BY r.product_id
            """, nativeQuery = true)
    List<Object[]> findRatingStatsByProductIds(@Param("productIds") Collection<Long> productIds);

    @Query(value = """
            SELECT r.id, u.full_name, r.rating,
                   COALESCE(oi.variant_name_snapshot, '') AS variant_name,
                   r.comment, r.created_at
            FROM reviews r
            JOIN users u ON u.id = r.user_id
            LEFT JOIN (
                SELECT oi1.order_id, pv.product_id, MIN(oi1.variant_name_snapshot) AS variant_name_snapshot
                FROM order_items oi1
                JOIN product_variants pv ON pv.id = oi1.variant_id
                GROUP BY oi1.order_id, pv.product_id
            ) oi ON oi.order_id = r.order_id AND oi.product_id = r.product_id
            WHERE r.product_id = :productId AND r.is_visible = TRUE
            ORDER BY r.created_at DESC
            """, nativeQuery = true)
    List<Object[]> findVisibleReviewDetailsByProductId(@Param("productId") Long productId);
}
