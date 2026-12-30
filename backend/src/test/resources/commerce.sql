DELETE FROM product_review_summaries;
DELETE FROM reviews;
DELETE FROM payment_transactions;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM vouchers;
DELETE FROM cart_items;
DELETE FROM carts;
DELETE FROM product_variants;
DELETE FROM products;
DELETE FROM categories;
DELETE FROM brands;
DELETE FROM user_addresses;
DELETE FROM users;

INSERT INTO users(id,email,password_hash,full_name,status,role,created_at)
VALUES(1,'test@example.org','disabled','Customer','ACTIVE','ROLE_CUSTOMER',CURRENT_TIMESTAMP);
INSERT INTO categories(id,name,slug,is_active) VALUES(1,'Điều hòa','dieu-hoa',true);
INSERT INTO brands(id,name,slug,is_active) VALUES(1,'Daikin','daikin',true);
INSERT INTO products(id,name,slug,brand_id,category_id,is_active,warranty_months,created_at,specs_json)
VALUES (1,'Daikin A','a',1,1,true,12,CURRENT_TIMESTAMP,JSON '{"power_watts":900}'),
       (2,'Daikin B','b',1,1,true,12,CURRENT_TIMESTAMP,JSON '{"power_watts":1200}'),
       (3,'Daikin C','c',1,1,true,12,CURRENT_TIMESTAMP,JSON '{"power_watts":2000}');
INSERT INTO product_variants(id,sku_code,product_id,variant_name,original_price,sale_price,stock_quantity,attributes_json)
VALUES (1,'SKU1',1,'1 HP',12000000,10000000,5,JSON '{"power_hp":"1.0HP"}'),
       (2,'SKU2',2,'1 HP',12000000,10000000,5,JSON '{"power_hp":"1.0HP"}'),
       (3,'SKU3',3,'1 HP',12000000,10000000,5,JSON '{"power_hp":"1.0HP"}'),
       (4,'SKU4',1,'2 HP',18000000,17000000,0,JSON '{"power_hp":"2.0HP"}');
INSERT INTO vouchers(id,code,discount_type,discount_value,max_discount_amount,min_order_value,usage_limit,used_count,start_date,end_date)
VALUES(1,'CAP','PERCENT',10,500000,5000000,5,0,DATEADD('DAY',-1,CURRENT_TIMESTAMP),DATEADD('DAY',1,CURRENT_TIMESTAMP));
CREATE ALIAS IF NOT EXISTS JSON_EXTRACT FOR "com.shopmini.CommerceTest.jsonExtract";
CREATE ALIAS IF NOT EXISTS JSON_UNQUOTE FOR "com.shopmini.CommerceTest.unquote";
