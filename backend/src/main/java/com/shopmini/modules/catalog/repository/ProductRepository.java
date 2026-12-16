package com.shopmini.modules.catalog.repository;

import com.shopmini.modules.catalog.entity.Product;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @EntityGraph(attributePaths = {"category", "brand"})
    Optional<Product> findBySlugAndIsActiveTrue(String slug);

    @EntityGraph(attributePaths = {"category", "brand"})
    Optional<Product> findWithAssociationsById(Long id);

    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findByIdIn(Collection<Long> ids);

    long countByCategoryId(Long categoryId);

    long countByBrandId(Long brandId);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query(value = """
            SELECT pv.product_id, COALESCE(SUM(oi.quantity), 0) AS sold_qty
            FROM order_items oi
            JOIN orders o ON o.id = oi.order_id
            JOIN product_variants pv ON pv.id = oi.variant_id
            WHERE pv.product_id IN :productIds AND o.order_status <> 'CANCELLED'
            GROUP BY pv.product_id
            """, nativeQuery = true)
    List<Object[]> findSoldCountsByProductIds(@Param("productIds") Collection<Long> productIds);
}
