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
import java.util.Set;
import java.util.stream.Collectors;

@Repository
public class ProductSearchRepository {

    private final EntityManager entityManager;

    public ProductSearchRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public record SearchResult(PageResponse<Long> page, Set<Long> variantIds) {}

    public SearchResult searchProductIds(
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
        if (minPrice != null) {
            where.append(" AND pv.sale_price >= :minPrice ");
            params.put("minPrice", minPrice);
        }
        if (maxPrice != null) {
            where.append(" AND pv.sale_price <= :maxPrice ");
            params.put("maxPrice", maxPrice);
        }
        if (inverter != null) {
            where.append(" AND JSON_EXTRACT(p.specs_json, '$.inverter') IS NOT NULL AND p.spec_inverter = :inverter ");
            params.put("inverter", inverter);
        }
        if (StringUtils.hasText(gasType)) {
            where.append(" AND p.spec_gas_type = :gasType ");
            params.put("gasType", gasType.trim());
        }
        if (StringUtils.hasText(powerHp)) {
            where.append("""
                    AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(pv.attributes_json, '$.power_hp')),
                        JSON_UNQUOTE(JSON_EXTRACT(p.specs_json, '$.power_hp'))) = :powerHp
                    """);
            params.put("powerHp", powerHp.trim());
        }
        appendPowerWattsFilter(where, powerWattsRange);
        appendCapacityFilter(where, params, capacityRange, capacityLiters);
        appendScreenInchFilter(where, params, screenInch);

        String from = """
                FROM products p
                JOIN categories c ON c.id = p.category_id
                JOIN brands b ON b.id = p.brand_id
                JOIN product_variants pv ON pv.product_id = p.id
                """ + where;

        Query countQuery = entityManager.createNativeQuery("SELECT COUNT(DISTINCT p.id) " + from);
        params.forEach(countQuery::setParameter);
        long totalElements = ((Number) countQuery.getSingleResult()).longValue();

        int safeSize = Math.max(1, Math.min(size, 100));
        int safePage = Math.max(1, page);
        int totalPages = Math.max(1, (int) Math.ceil((double) totalElements / safeSize));
        long offset = (long) (safePage - 1) * safeSize;

        String orderClause = resolveOrderClause(sort);
        String selectSql = "SELECT p.id " + from + " GROUP BY p.id " + orderClause + " LIMIT :limit OFFSET :offset ";

        Query dataQuery = entityManager.createNativeQuery(selectSql);
        params.forEach(dataQuery::setParameter);
        dataQuery.setParameter("limit", safeSize);
        dataQuery.setParameter("offset", offset);

        @SuppressWarnings("unchecked")
        List<Number> rows = dataQuery.getResultList();
        List<Long> ids = rows.stream().map(Number::longValue).toList();

        var idPage = new PageResponse<>(ids, safePage, safeSize, totalElements, totalPages);
        boolean variantFilter = minPrice != null || maxPrice != null || StringUtils.hasText(powerHp)
                || StringUtils.hasText(capacityRange) || capacityLiters != null || StringUtils.hasText(screenInch);
        if (!variantFilter || ids.isEmpty()) {
            return new SearchResult(idPage, Set.of());
        }

        Query variants = entityManager.createNativeQuery("SELECT pv.id " + from + " AND p.id IN :ids");
        params.forEach(variants::setParameter);
        variants.setParameter("ids", ids);
        @SuppressWarnings("unchecked")
        List<Number> matches = variants.getResultList();
        return new SearchResult(idPage, matches.stream().map(Number::longValue).collect(Collectors.toSet()));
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
                sql.append(" AND p.is_active = FALSE ")
                        .append(" AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p.content_json, '$.draft')), 'false') = :draft ");
                params.put("draft", Boolean.toString("DRAFT".equals(normalizedStatus)));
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
        String expr = "CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(pv.attributes_json, '$.capacity_liters')), "
                + "JSON_UNQUOTE(JSON_EXTRACT(p.specs_json, '$.capacity_liters'))) AS DECIMAL(10,2))";
        if (capacityLiters != null) {
            where.append(" AND ").append(expr).append(" = :capacityLiters ");
            params.put("capacityLiters", capacityLiters);
        } else if (StringUtils.hasText(capacityRange)) {
            switch (capacityRange.trim()) {
                case "lt250" -> where.append(" AND ").append(expr).append(" < 250 ");
                case "250-400" -> where.append(" AND ").append(expr).append(" BETWEEN 250 AND 400 ");
                case "gt400" -> where.append(" AND ").append(expr).append(" > 400 ");
            }
        }
    }

    private void appendScreenInchFilter(StringBuilder where, Map<String, Object> params, String screenInch) {
        if (!StringUtils.hasText(screenInch)) return;
        String value = screenInch.trim();
        boolean minimum = value.endsWith("+");
        int size = parsePositiveInt(minimum ? value.substring(0, value.length() - 1) : value, -1);
        if (size <= 0) return;
        where.append(" AND CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(pv.attributes_json, '$.screen_inch')), ")
                .append("JSON_UNQUOTE(JSON_EXTRACT(p.specs_json, '$.screen_inch'))) AS DECIMAL(8,2)) ")
                .append(minimum ? ">= " : "= ").append(":screenInch ");
        params.put("screenInch", size);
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
