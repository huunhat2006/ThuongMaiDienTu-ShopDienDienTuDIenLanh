-- V2: Categories, Brands, Products (JSON specs + FULLTEXT) & Product Variants (SKU)
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    parent_id BIGINT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS brands (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    logo_url VARCHAR(255) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    brand_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    title_seo VARCHAR(255) NULL,
    short_description TEXT NULL,
    detailed_description LONGTEXT NULL,
    warranty_months INT NOT NULL DEFAULT 12,
    specs_json JSON NULL,
    -- Generated columns hỗ trợ lọc động < 300ms trên 10.000 SKU
    spec_inverter BOOLEAN GENERATED ALWAYS AS (
        CASE
            WHEN JSON_EXTRACT(specs_json, '$.inverter') = TRUE THEN TRUE
            WHEN JSON_UNQUOTE(JSON_EXTRACT(specs_json, '$.inverter')) = 'true' THEN TRUE
            ELSE FALSE
        END
    ) STORED,
    spec_gas_type VARCHAR(30) GENERATED ALWAYS AS (
        JSON_UNQUOTE(JSON_EXTRACT(specs_json, '$.gas_type'))
    ) STORED,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_products_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
    FULLTEXT INDEX ft_products_search (name, short_description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_products_filter ON products(is_active, category_id, brand_id, spec_inverter);
CREATE INDEX idx_products_gas ON products(spec_gas_type);

CREATE TABLE IF NOT EXISTS product_variants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    sku_code VARCHAR(100) NOT NULL UNIQUE,
    variant_name VARCHAR(255) NOT NULL,
    attributes_json JSON NOT NULL,
    original_price DECIMAL(15, 2) NOT NULL,
    sale_price DECIMAL(15, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT chk_variant_price CHECK (sale_price >= 0 AND sale_price <= original_price),
    CONSTRAINT chk_variant_stock CHECK (stock_quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_variants_product_price ON product_variants(product_id, sale_price, stock_quantity);
