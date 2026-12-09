-- S2: 6 Danh mục đồng đều & 12 Thương hiệu ngành Điện – Điện tử – Điện lạnh
INSERT INTO categories (id, name, slug, parent_id, is_active) VALUES
(1, 'Điều hòa / Máy lạnh', 'dieu-hoa-may-lanh', NULL, TRUE),
(2, 'Tủ lạnh', 'tu-lanh', NULL, TRUE),
(3, 'Máy giặt', 'may-giat', NULL, TRUE),
(4, 'Tivi', 'tivi', NULL, TRUE),
(5, 'Thiết bị gia dụng', 'thiet-bi-gia-dung', NULL, TRUE),
(6, 'Thiết bị làm mát & lọc không khí', 'thiet-bi-lam-mat-loc-khong-khi', NULL, TRUE);

INSERT INTO brands (id, name, slug, logo_url, is_active) VALUES
(1, 'Daikin', 'daikin', '/images/brands/daikin.png', TRUE),
(2, 'Panasonic', 'panasonic', '/images/brands/panasonic.png', TRUE),
(3, 'Samsung', 'samsung', '/images/brands/samsung.png', TRUE),
(4, 'LG', 'lg', '/images/brands/lg.png', TRUE),
(5, 'Sony', 'sony', '/images/brands/sony.png', TRUE),
(6, 'Toshiba', 'toshiba', '/images/brands/toshiba.png', TRUE),
(7, 'Sharp', 'sharp', '/images/brands/sharp.png', TRUE),
(8, 'Electrolux', 'electrolux', '/images/brands/electrolux.png', TRUE),
(9, 'Aqua', 'aqua', '/images/brands/aqua.png', TRUE),
(10, 'Sunhouse', 'sunhouse', '/images/brands/sunhouse.png', TRUE),
(11, 'Philips', 'philips', '/images/brands/philips.png', TRUE),
(12, 'Kangaroo', 'kangaroo', '/images/brands/kangaroo.png', TRUE);
