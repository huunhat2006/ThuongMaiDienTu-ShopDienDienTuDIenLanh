package com.shopmini.modules.catalog.repository;

import com.shopmini.modules.catalog.entity.ProductVariant;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductIdOrderByIdAsc(Long productId);

    List<ProductVariant> findByProductIdInOrderByIdAsc(Collection<Long> productIds);

    @EntityGraph(attributePaths = {"product", "product.category", "product.brand"})
    Optional<ProductVariant> findWithProductById(Long id);

    boolean existsBySkuCodeIgnoreCase(String skuCode);

    boolean existsBySkuCodeIgnoreCaseAndIdNot(String skuCode, Long id);

    @Query(value = "SELECT COUNT(*) FROM order_items WHERE variant_id = :variantId", nativeQuery = true)
    long countOrderItemsByVariantId(@Param("variantId") Long variantId);

    @Query(value = "SELECT COUNT(*) FROM cart_items WHERE variant_id = :variantId", nativeQuery = true)
    long countCartItemsByVariantId(@Param("variantId") Long variantId);

    long countByStockQuantityLessThanEqual(int threshold);

    @EntityGraph(attributePaths = {"product"})
    List<ProductVariant> findByStockQuantityLessThanEqualOrderByStockQuantityAscIdAsc(int threshold, Pageable pageable);

    @Modifying
    @Query("UPDATE ProductVariant v SET v.stockQuantity = v.stockQuantity - :qty WHERE v.id = :id AND v.stockQuantity >= :qty")
    int deductStockIfAvailable(@Param("id") Long variantId, @Param("qty") int quantity);

    @Modifying
    @Query("UPDATE ProductVariant v SET v.stockQuantity = v.stockQuantity + :qty WHERE v.id = :id")
    int restoreStock(@Param("id") Long variantId, @Param("qty") int quantity);
}
