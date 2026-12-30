package com.shopmini.modules.catalog.repository;

import com.shopmini.modules.catalog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByIsActiveTrueOrderByIdAsc();

    List<Category> findAllByOrderByIdAsc();

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    long countByParentId(Long parentId);

    @Query("SELECT p.category.id, COUNT(p) FROM Product p WHERE p.isActive = true GROUP BY p.category.id")
    List<Object[]> countActiveProductsByCategory();

    @Query(value = """
            SELECT p.category_id, COUNT(DISTINCT p.id),
                   MAX(CASE WHEN JSON_EXTRACT(p.specs_json, '$.inverter') IS NOT NULL THEN 1 ELSE 0 END) AS inverter,
                   MAX(CASE WHEN JSON_EXTRACT(p.specs_json, '$.power_hp') IS NOT NULL
                         OR JSON_EXTRACT(pv.attributes_json, '$.power_hp') IS NOT NULL THEN 1 ELSE 0 END) AS power_hp,
                   MAX(CASE WHEN JSON_EXTRACT(p.specs_json, '$.power_watts') IS NOT NULL THEN 1 ELSE 0 END) AS power_watts,
                   MAX(CASE WHEN JSON_EXTRACT(p.specs_json, '$.capacity_liters') IS NOT NULL
                         OR JSON_EXTRACT(pv.attributes_json, '$.capacity_liters') IS NOT NULL THEN 1 ELSE 0 END) AS capacity_liters,
                   MAX(CASE WHEN JSON_EXTRACT(p.specs_json, '$.screen_inch') IS NOT NULL
                         OR JSON_EXTRACT(pv.attributes_json, '$.screen_inch') IS NOT NULL THEN 1 ELSE 0 END) AS screen_inch,
                   MAX(CASE WHEN JSON_EXTRACT(p.specs_json, '$.gas_type') IS NOT NULL THEN 1 ELSE 0 END) AS gas_type
            FROM products p
            JOIN brands b ON b.id = p.brand_id
            JOIN product_variants pv ON pv.product_id = p.id
            WHERE p.is_active = TRUE AND b.is_active = TRUE
            GROUP BY p.category_id
            """, nativeQuery = true)
    List<Object[]> findStorefrontFacets();
}
