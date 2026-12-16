package com.shopmini.modules.catalog.repository;

import com.shopmini.common.response.PageResponse;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class ProductSearchRepository {

    private final EntityManager entityManager;

    public ProductSearchRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public PageResponse<Long> searchProductIds(
            String keyword,
            Long categoryId,
            List<Long> brandIds,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean inverter,
            String powerHp,
            String powerWattsRange,
            String capacityRange,
            Integer capacityLiters,
            String screenInch,
            String gasType,
            String sort,
            int page,
            int size
    ) {
        Map<String, Object> params = new HashMap<>();
        StringBuilder where = new StringBuilder(" WHERE p.is_active = TRUE AND c.is_active = TRUE AND b.is_active = TRUE ");

        appendKeywordFilter(where, params, keyword);
        if (categoryId != null) {
            where.append(" AND p.category_id = :categoryId ");
            params.put("categoryId", categoryId);
        }
        if (brandIds != null && !brandIds.isEmpty()) {
            where.append(" AND p.brand_id IN :brandIds ");
            params.put("brandIds", brandIds);
        }
        if (minPrice != null || maxPrice != null) {
            where.append(" AND EXISTS (SELECT 1 FROM product_variants pv_pr WHERE pv_pr.product_id = p.id ");
            if (minPrice != null) {
                where.append(" AND pv_pr.sale_price >= :minPrice ");
                params.put("minPrice", minPrice);
            }
            if (maxPrice != null) {
                where.append(" AND pv_pr.sale_price <= :maxPrice ");
                params.put("maxPrice", maxPrice);
            }
            where.append(") ");
        }
        if (Boolean.TRUE.equals(inverter)) {
            where.append(" AND p.spec_inverter = TRUE ");
        }
        if (StringUtils.hasText(gasType)) {
            where.append(" AND p.spec_gas_type = :gasType ");
            params.put("gasType", gasType.trim());
        }
        if (StringUtils.hasText(powerHp)) {
            where.append("""
                     AND (EXISTS (
                        SELECT 1 FROM product_variants pv_hp
                        WHERE pv_hp.product_id = p.id
                          AND JSON_UNQUOTE(JSON_EXTRACT(pv_hp.attributes_json, '$.power_hp')) = :powerHp
                     ) OR JSON_UNQUOTE(JSON_EXTRACT(p.specs_json, '$.power_hp')) = :powerHp)
                    """);
            params.put("powerHp", powerHp.trim());
        }
        appendPowerWattsFilter(where, powerWattsRange);
        appendCapacityFilter(where, params, capacityRange, capacityLiters);
        appendScreenInchFilter(where, params, screenInch);

        String countSql = """
                SELECT COUNT(DISTINCT p.id)
                FROM products p
                JOIN categories c ON c.id = p.category_id
                JOIN brands b ON b.id = p.brand_id
                """ + where;

        Query countQuery = entityManager.createNativeQuery(countSql);
        params.forEach(countQuery::setParameter);
        long totalElements = ((Number) countQuery.getSingleResult()).longValue();

        int safeSize = Math.max(1, Math.min(size, 100));
        int safePage = Math.max(1, page);
        int totalPages = Math.max(1, (int) Math.ceil((double) totalElements / safeSize));
        int offset = (safePage - 1) * safeSize;

        String orderClause = resolveOrderClause(sort);
        String selectSql = """
                SELECT p.id
                FROM products p
                JOIN categories c ON c.id = p.category_id
                JOIN brands b ON b.id = p.brand_id
                LEFT JOIN product_variants pv ON pv.product_id = p.id
                """ + where + " GROUP BY p.id " + orderClause + " LIMIT :limit OFFSET :offset ";

        Query dataQuery = entityManager.createNativeQuery(selectSql);
        params.forEach(dataQuery::setParameter);
        dataQuery.setParameter("limit", safeSize);
        dataQuery.setParameter("offset", offset);

        @SuppressWarnings("unchecked")
        List<Number> rows = dataQuery.getResultList();
        List<Long> ids = rows.stream().map(Number::longValue).toList();

        return new PageResponse<>(ids, safePage, safeSize, totalElements, totalPages);
    }

    public List<Long> findAdminProductIds(String keyword, Long categoryId, Long brandId, String status) {
        Map<String, Object> params = new HashMap<>();
        StringBuilder sql = new StringBuilder("""
                SELECT DISTINCT p.id
                FROM products p
                JOIN categories c ON c.id = p.category_id
                JOIN brands b ON b.id = p.brand_id
                WHERE 1=1
                """);

        if (StringUtils.hasText(keyword)) {
            sql.append("""
                     AND (LOWER(p.name) LIKE :kw
                          OR LOWER(p.slug) LIKE :kw
                          OR EXISTS (
                              SELECT 1 FROM product_variants pv_s
                              WHERE pv_s.product_id = p.id AND LOWER(pv_s.sku_code) LIKE :kw
                          ))
                    """);
            params.put("kw", "%" + keyword.trim().toLowerCase() + "%");
        }
        if (categoryId != null) {
            sql.append(" AND p.category_id = :categoryId ");
            params.put("categoryId", categoryId);
        }
        if (brandId != null) {
            sql.append(" AND p.brand_id = :brandId ");
            params.put("brandId", brandId);
        }
        if (StringUtils.hasText(status)) {
            String normalizedStatus = status.trim().toUpperCase();
            if ("ACTIVE".equals(normalizedStatus)) {
                sql.append(" AND p.is_active = TRUE ");
            } else if ("HIDDEN".equals(normalizedStatus) || "DRAFT".equals(normalizedStatus)) {
                sql.append(" AND p.is_active = FALSE ");
            }
        }
        sql.append(" ORDER BY p.id DESC ");

        Query query = entityManager.createNativeQuery(sql.toString());
        params.forEach(query::setParameter);
        @SuppressWarnings("unchecked")
        List<Number> rows = query.getResultList();
        return rows.stream().map(Number::longValue).toList();
    }

    private void appendKeywordFilter(StringBuilder where, Map<String, Object> params, String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return;
        }
        String[] tokens = keyword.trim().toLowerCase().split("\\s+");
        int idx = 0;
        for (String token : tokens) {
            if (token.isBlank()) {
                continue;
            }
            String paramName = "kw" + idx++;
            if ("tv".equals(token)) {
                where.append("""
                         AND (LOWER(p.name) LIKE :%s OR LOWER(p.name) LIKE :%s_alt
                              OR LOWER(COALESCE(p.short_description, '')) LIKE :%s
                              OR LOWER(c.name) LIKE :%s)
                        """.formatted(paramName, paramName, paramName, paramName));
                params.put(paramName, "%tv%");
                params.put(paramName + "_alt", "%tivi%");
            } else {
                where.append("""
                         AND (LOWER(p.name) LIKE :%s
                              OR LOWER(COALESCE(p.short_description, '')) LIKE :%s
                              OR LOWER(b.name) LIKE :%s
                              OR LOWER(c.name) LIKE :%s
                              OR EXISTS (
                                  SELECT 1 FROM product_variants pv_kw
                                  WHERE pv_kw.product_id = p.id
                                    AND (LOWER(pv_kw.variant_name) LIKE :%s OR LOWER(pv_kw.sku_code) LIKE :%s)
                              ))
                        """.formatted(paramName, paramName, paramName, paramName, paramName, paramName));
                params.put(paramName, "%" + token + "%");
            }
        }
    }

    private void appendPowerWattsFilter(StringBuilder where, String powerWattsRange) {
        if (!StringUtils.hasText(powerWattsRange)) {
            return;
        }
        String expr = "CAST(JSON_UNQUOTE(JSON_EXTRACT(p.specs_json, '$.power_watts')) AS DECIMAL(10,2))";
        where.append(" AND JSON_EXTRACT(p.specs_json, '$.power_watts') IS NOT NULL ");
        switch (powerWattsRange.trim()) {
            case "lt500" -> where.append(" AND ").append(expr).append(" > 0 AND ").append(expr).append(" < 500 ");
            case "500-1500" -> where.append(" AND ").append(expr).append(" BETWEEN 500 AND 1500 ");
            case "gt1500" -> where.append(" AND ").append(expr).append(" > 1500 ");
            default -> {
            }
        }
    }

    private void appendCapacityFilter(
            StringBuilder where,
            Map<String, Object> params,
            String capacityRange,
            Integer capacityLiters
    ) {
        if (capacityLiters != null) {
            where.append("""
                     AND EXISTS (
                         SELECT 1 FROM product_variants pv_cap
                         WHERE pv_cap.product_id = p.id
                           AND JSON_EXTRACT(pv_cap.attributes_json, '$.capacity_liters') IS NOT NULL
                           AND CAST(JSON_UNQUOTE(JSON_EXTRACT(pv_cap.attributes_json, '$.capacity_liters')) AS UNSIGNED) = :capacityLiters
                     )
                    """);
            params.put("capacityLiters", capacityLiters);
            return;
        }
        if (!StringUtils.hasText(capacityRange)) {
            return;
        }
        String expr = "CAST(JSON_UNQUOTE(JSON_EXTRACT(pv_cap.attributes_json, '$.capacity_liters')) AS DECIMAL(10,2))";
        String condition = switch (capacityRange.trim()) {
            case "lt250" -> expr + " < 250";
            case "250-400" -> expr + " BETWEEN 250 AND 400";
            case "gt400" -> expr + " > 400";
            default -> null;
        };
        if (condition != null) {
            where.append("""
                     AND EXISTS (
                         SELECT 1 FROM product_variants pv_cap
                         WHERE pv_cap.product_id = p.id
                           AND JSON_EXTRACT(pv_cap.attributes_json, '$.capacity_liters') IS NOT NULL
                           AND\s""").append(condition).append(" ) ");
        }
    }

    private void appendScreenInchFilter(StringBuilder where, Map<String, Object> params, String screenInch) {
        if (!StringUtils.hasText(screenInch)) {
            return;
        }
        String trimmed = screenInch.trim();
        if (trimmed.endsWith("+")) {
            int minInch = parsePositiveInt(trimmed.substring(0, trimmed.length() - 1), 65);
            where.append("""
                     AND EXISTS (
                         SELECT 1 FROM product_variants pv_scr
                         WHERE pv_scr.product_id = p.id
                           AND JSON_EXTRACT(pv_scr.attributes_json, '$.screen_inch') IS NOT NULL
                           AND CAST(JSON_UNQUOTE(JSON_EXTRACT(pv_scr.attributes_json, '$.screen_inch')) AS UNSIGNED) >= :minScreenInch
                     )
                    """);
            params.put("minScreenInch", minInch);
        } else {
            int exactInch = parsePositiveInt(trimmed, -1);
            if (exactInch > 0) {
                where.append("""
                         AND EXISTS (
                             SELECT 1 FROM product_variants pv_scr
                             WHERE pv_scr.product_id = p.id
                               AND JSON_EXTRACT(pv_scr.attributes_json, '$.screen_inch') IS NOT NULL
                               AND CAST(JSON_UNQUOTE(JSON_EXTRACT(pv_scr.attributes_json, '$.screen_inch')) AS UNSIGNED) = :exactScreenInch
                         )
                        """);
                params.put("exactScreenInch", exactInch);
            }
        }
    }

    private String resolveOrderClause(String sort) {
        if (!StringUtils.hasText(sort)) {
            return " ORDER BY p.id ASC ";
        }
        return switch (sort.trim().toLowerCase()) {
            case "price_asc" -> " ORDER BY COALESCE(MIN(pv.sale_price), 0) ASC, p.id ASC ";
            case "price_desc" -> " ORDER BY COALESCE(MIN(pv.sale_price), 0) DESC, p.id ASC ";
            case "newest" -> " ORDER BY p.created_at DESC, p.id DESC ";
            case "bestseller", "best_selling" -> """
                     ORDER BY COALESCE((
                         SELECT SUM(oi.quantity)
                         FROM order_items oi
                         JOIN orders o ON o.id = oi.order_id
                         JOIN product_variants pv_s ON pv_s.id = oi.variant_id
                         WHERE pv_s.product_id = p.id AND o.order_status <> 'CANCELLED'
                     ), 0) DESC, p.id ASC
                    """;
            default -> " ORDER BY p.id ASC ";
        };
    }

    private int parsePositiveInt(String raw, int fallback) {
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException ex) {
            return fallback;
        }
    }
}
