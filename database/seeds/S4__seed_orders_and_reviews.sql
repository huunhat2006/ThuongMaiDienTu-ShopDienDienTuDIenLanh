-- S4: Completed Orders & Reviews to test AI Review Summarizer (>= 3 reviews)
INSERT INTO orders (id, order_code, user_id, voucher_id, subtotal_amount, discount_amount, total_amount, payment_method, payment_status, order_status, shipping_address_snapshot) VALUES
(1, 'ORD-2026-0001', 2, NULL, 10000000.00, 0.00, 10000000.00, 'COD', 'PAID', 'COMPLETED', 'Nguyễn Văn An | 0902000002 | 123 Nguyễn Trãi, Thanh Xuân, Hà Nội'),
(2, 'ORD-2026-0002', 3, NULL, 10000000.00, 0.00, 10000000.00, 'VNPAY', 'PAID', 'COMPLETED', 'Trần Thị Bình | 0903000003 | 45 Lê Lợi, Quận 1, TP. HCM'),
(3, 'ORD-2026-0003', 4, NULL, 10000000.00, 0.00, 10000000.00, 'MOMO', 'PAID', 'COMPLETED', 'Lê Minh Cường | 0904000004 | 88 Hai Bà Trưng, Đà Nẵng');

INSERT INTO order_items (id, order_id, variant_id, product_name_snapshot, variant_name_snapshot, unit_price, quantity) VALUES
(1, 1, 1, 'Điều hòa Daikin Inverter ATKF Series', 'Daikin 1.0 HP - Phòng < 15m2', 10000000.00, 1),
(2, 2, 1, 'Điều hòa Daikin Inverter ATKF Series', 'Daikin 1.0 HP - Phòng < 15m2', 10000000.00, 1),
(3, 3, 1, 'Điều hòa Daikin Inverter ATKF Series', 'Daikin 1.0 HP - Phòng < 15m2', 10000000.00, 1);

INSERT INTO reviews (id, product_id, user_id, order_id, rating, comment, is_visible) VALUES
(1, 1, 2, 1, 5, 'Máy làm lạnh rất nhanh, chạy ban đêm cực kỳ êm, hóa đơn tiền điện tháng rồi giảm rõ rệt.', TRUE),
(2, 1, 3, 2, 4, 'Gió Coanda thổi dễ chịu không bị buốt đầu, tuy nhiên đèn báo trên dàn lạnh ban đêm hơi sáng.', TRUE),
(3, 1, 4, 3, 5, 'Lắp đặt chuyên nghiệp, cục nóng êm, lọc không khí tốt cho nhà có trẻ nhỏ.', TRUE);
