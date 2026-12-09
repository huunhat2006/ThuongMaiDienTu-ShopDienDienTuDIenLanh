-- Benchmark query plan for TC-02 (< 300ms target over 10k SKUs)
EXPLAIN ANALYZE
SELECT DISTINCT p.id, p.name, p.slug, MIN(pv.sale_price) AS min_price
FROM products p
JOIN product_variants pv ON pv.product_id = p.id
WHERE p.is_active = TRUE
  AND p.category_id = 1
  AND p.brand_id IN (1, 2)
  AND p.spec_inverter = TRUE
  AND pv.sale_price BETWEEN 10000000 AND 15000000
GROUP BY p.id, p.name, p.slug
ORDER BY min_price ASC
LIMIT 20 OFFSET 0;
