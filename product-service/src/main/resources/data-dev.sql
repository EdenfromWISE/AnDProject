-- =============================================================
-- SEED DATA: H2 Dev (chạy sau schema-h2.sql)
-- =============================================================

INSERT INTO tbl_user (id, username, email, password, role) VALUES
    (1, 'admin', 'admin@shop.vn',  'admin123', 'ADMIN'),
    (2, 'alice', 'alice@test.com', 'alice123', 'USER'),
    (3, 'bob',   'bob@test.com',   'bob123',   'USER');

INSERT INTO tbl_brand (id, name, origin_country) VALUES
    (1, 'Apple',     'Mỹ'),
    (2, 'Samsung',   'Hàn Quốc'),
    (3, 'Unbranded', NULL);

INSERT INTO tbl_category (id, name, slug, parent_id) VALUES
    (1,  'Điện tử',           'dien-tu',       NULL),
    (8,  'Thời trang',        'thoi-trang',    NULL),
    (2,  'Điện thoại',        'dien-thoai',    1),
    (3,  'Máy tính xách tay', 'laptop',        1),
    (4,  'iPhone',            'iphone',        2),
    (5,  'Samsung',           'samsung',       2),
    (6,  'Gaming',            'laptop-gaming', 3),
    (7,  'Văn phòng',         'laptop-vp',     3),
    (9,  'Quần áo',           'quan-ao',       8),
    (10, 'Giày dép',          'giay-dep',      8),
    (11, 'Nam',               'quan-ao-nam',   9),
    (12, 'Nữ',                'quan-ao-nu',    9);

INSERT INTO tbl_product (id, name, description, price, category_id, brand_id) VALUES
    (1, 'iPhone 15 Pro',  'Smartphone cao cấp Apple chip A17 Pro', 25000000, 4, 1),
    (2, 'MacBook Pro M3', 'Laptop chuyên nghiệp cho lập trình viên', 45000000, 6, 1),
    (3, 'Áo Polo Nam',    'Áo polo cotton thoáng mát',               350000,  11, 3);

INSERT INTO tbl_product_variant (sku, color, size, stock_quantity, price_modifier, product_id) VALUES
    ('IPH15P-BLK-128', 'Đen',   '128GB', 50,  0,       1),
    ('IPH15P-WHT-256', 'Trắng', '256GB', 30,  2000000, 1),
    ('MBP-M3-16-512',  'Bạc',   NULL,    20,  0,       2),
    ('POLO-WHT-M',     'Trắng', 'M',     100, 0,       3),
    ('POLO-BLK-L',     'Đen',   'L',     60,  0,       3);

INSERT INTO tbl_product_image (image_url, is_primary, product_id) VALUES
    ('https://img/iphone15pro.jpg', TRUE,  1),
    ('https://img/macbookm3.jpg',   TRUE,  2),
    ('https://img/polo.jpg',        TRUE,  3);

INSERT INTO tbl_feedback (id, overall_rating, comment, is_verified_purchase, product_id, user_id) VALUES
    (1, 5, 'Máy rất mượt, camera đỉnh!',           TRUE, 1, 2),
    (2, 4, 'Pin tốt, hiệu năng cao, giá hơi đắt.', TRUE, 1, 3),
    (3, 5, 'Laptop siêu mạnh!',                    TRUE, 2, 2);

INSERT INTO tbl_feedback_attribute_rating (attribute_name, rating, feedback_id) VALUES
    ('performance',    5, 1),
    ('battery_life',   4, 1),
    ('value_for_money',4, 1),
    ('performance',    4, 2),
    ('battery_life',   4, 2),
    ('value_for_money',3, 2),
    ('performance',    5, 3),
    ('durability',     5, 3);

INSERT INTO tbl_helpful_vote (is_helpful, feedback_id, user_id) VALUES
    (TRUE, 1, 3),
    (TRUE, 2, 2);
