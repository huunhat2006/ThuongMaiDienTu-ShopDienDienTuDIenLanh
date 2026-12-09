-- S1: Sample Admin, Customers (BCrypt $2a$10$) & Vouchers
-- Mật khẩu mẫu cho các tài khoản dev seed bên dưới: secret (thay đổi ngay khi lên môi trường thực tế)
INSERT INTO users (email, password_hash, full_name, phone, role, status) VALUES
('admin@shopmini.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Quản Trị Viên ShopMini', '0901000001', 'ROLE_ADMIN', 'ACTIVE'),
('khach1@shopmini.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Nguyễn Văn An', '0902000002', 'ROLE_CUSTOMER', 'ACTIVE'),
('khach2@shopmini.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Trần Thị Bình', '0903000003', 'ROLE_CUSTOMER', 'ACTIVE'),
('khach3@shopmini.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Lê Minh Cường', '0904000004', 'ROLE_CUSTOMER', 'ACTIVE');

INSERT INTO user_addresses (user_id, recipient_name, phone, address_detail, is_default) VALUES
(2, 'Nguyễn Văn An', '0902000002', '123 Nguyễn Trãi, Phường Thượng Đình, Quận Thanh Xuân, Hà Nội', TRUE),
(3, 'Trần Thị Bình', '0903000003', '45 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh', TRUE);

INSERT INTO vouchers (code, discount_type, discount_value, max_discount_amount, min_order_value, usage_limit, used_count, start_date, end_date) VALUES
('DIENLANH10', 'PERCENT', 10.00, 500000.00, 5000000.00, 100, 0, '2026-01-01 00:00:00', '2027-12-31 23:59:59'),
('GIAM300K', 'FIXED_AMOUNT', 300000.00, NULL, 3000000.00, 50, 0, '2026-01-01 00:00:00', '2027-12-31 23:59:59');
