ALTER TABLE cart_items ADD COLUMN added_price DECIMAL(15,2) NULL;
UPDATE cart_items ci JOIN product_variants v ON v.id = ci.variant_id SET ci.added_price = v.sale_price;
ALTER TABLE products ADD COLUMN content_json JSON NULL;
CREATE INDEX idx_orders_dashboard ON orders(created_at, order_status);
