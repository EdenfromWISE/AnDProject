-- =============================================================
-- SEED DATA: PostgreSQL Production
-- =============================================================

-- Users
INSERT INTO tbl_user (id, username, email, password, role) VALUES
    (1, 'admin',   'admin@shop.vn',   '$2a$10$placeholder_admin',   'ADMIN'),
    (2, 'alice',   'alice@gmail.com',  '$2a$10$placeholder_alice',   'USER'),
    (3, 'bob',     'bob@gmail.com',    '$2a$10$placeholder_bob',     'USER')
ON CONFLICT DO NOTHING;

SELECT setval('tbl_user_id_seq', 10);

-- Brands
INSERT INTO tbl_brand (id, name, logo_url, origin_country) VALUES
    (1, 'Apple',   'https://logo.apple.png',   'Mỹ'),
    (2, 'Samsung', 'https://logo.samsung.png', 'Hàn Quốc'),
    (3, 'Nike',    'https://logo.nike.png',    'Mỹ'),
    (4, 'Unbranded', NULL,                     NULL)
ON CONFLICT DO NOTHING;

SELECT setval('tbl_brand_id_seq', 10);

-- Categories
INSERT INTO tbl_category (id, name, description, slug, parent_id) VALUES
    (1,  'Điện tử',             'Thiết bị điện tử',        'dien-tu',          NULL),
    (8,  'Thời trang',          'Quần áo và phụ kiện',     'thoi-trang',       NULL),
    (2,  'Điện thoại',          'Smartphone các loại',     'dien-thoai',       1),
    (3,  'Máy tính xách tay',   'Laptop các loại',         'laptop',           1),
    (4,  'iPhone',              'Dòng iPhone của Apple',   'iphone',           2),
    (5,  'Samsung',             'Dòng Samsung Galaxy',     'samsung',          2),
    (6,  'Gaming',              'Laptop gaming',           'laptop-gaming',    3),
    (7,  'Văn phòng',           'Laptop văn phòng',        'laptop-van-phong', 3),
    (9,  'Quần áo',             'Các loại quần áo',        'quan-ao',          8),
    (10, 'Giày dép',            'Các loại giày dép',       'giay-dep',         8),
    (11, 'Nam',                 'Thời trang nam',          'quan-ao-nam',      9),
    (12, 'Nữ',                  'Thời trang nữ',           'quan-ao-nu',       9),
    (13, 'Thể thao',            'Giày thể thao',           'giay-the-thao',    10),
    (14, 'Công sở',             'Giày công sở',            'giay-cong-so',     10)
ON CONFLICT DO NOTHING;

SELECT setval('tbl_category_id_seq', 20);

-- Products
INSERT INTO tbl_product (id, name, description, price, category_id, brand_id) VALUES
    (1, 'iPhone 15 Pro',   'Smartphone cao cấp của Apple, chip A17 Pro',        25000000, 4,  1),
    (2, 'MacBook Pro M3',  'Laptop chuyên nghiệp dành cho lập trình viên',      45000000, 6,  1),
    (3, 'Samsung Galaxy S24', 'Flagship Android của Samsung',                   22000000, 5,  2),
    (4, 'Áo Polo Nam',     'Áo polo cotton thoáng mát, phong cách thể thao',      350000, 11, 4),
    (5, 'Nike Air Max 90', 'Giày thể thao Nike phiên bản classic',               2800000, 13, 3)
ON CONFLICT DO NOTHING;

SELECT setval('tbl_product_id_seq', 10);

-- Product Variants
INSERT INTO tbl_product_variant (sku, color, size, stock_quantity, price_modifier, product_id) VALUES
    ('IPH15P-BLK-128',  'Đen',   '128GB', 50,  0,        1),
    ('IPH15P-WHT-256',  'Trắng', '256GB', 30,  2000000,  1),
    ('MBP-M3-16-512',   'Bạc',   NULL,    20,  0,        2),
    ('SGS24-BLU-256',   'Xanh',  '256GB', 40,  0,        3),
    ('POLO-WHT-M',      'Trắng', 'M',     100, 0,        4),
    ('POLO-WHT-L',      'Trắng', 'L',     80,  0,        4),
    ('POLO-BLK-L',      'Đen',   'L',     60,  0,        4),
    ('NIKE-AM90-42',    'Trắng', '42',    25,  0,        5)
ON CONFLICT DO NOTHING;

-- Product Images
INSERT INTO tbl_product_image (image_url, is_primary, product_id) VALUES
    ('https://img.shop.vn/iphone15pro_1.jpg', TRUE,  1),
    ('https://img.shop.vn/iphone15pro_2.jpg', FALSE, 1),
    ('https://img.shop.vn/macbookm3_1.jpg',   TRUE,  2),
    ('https://img.shop.vn/s24_1.jpg',         TRUE,  3),
    ('https://img.shop.vn/polo_1.jpg',        TRUE,  4),
    ('https://img.shop.vn/nikeam90_1.jpg',    TRUE,  5)
ON CONFLICT DO NOTHING;

-- Feedbacks
INSERT INTO tbl_feedback (id, overall_rating, comment, is_verified_purchase, product_id, user_id) VALUES
    (1, 5, 'Máy rất mượt, camera đỉnh!',              TRUE,  1, 2),
    (2, 4, 'Pin tốt, hiệu năng cao, giá hơi đắt.',    TRUE,  1, 3),
    (3, 5, 'Laptop siêu mạnh, làm việc rất thích.',   TRUE,  2, 2),
    (4, 4, 'Áo đẹp, vải mát, mặc thoải mái.',         TRUE,  4, 3)
ON CONFLICT DO NOTHING;

SELECT setval('tbl_feedback_id_seq', 10);

-- Feedback Attribute Ratings
INSERT INTO tbl_feedback_attribute_rating (attribute_name, rating, feedback_id) VALUES
    ('performance',    5, 1),
    ('battery_life',   4, 1),
    ('durability',     5, 1),
    ('value_for_money',4, 1),
    ('performance',    4, 2),
    ('battery_life',   4, 2),
    ('value_for_money',3, 2),
    ('performance',    5, 3),
    ('durability',     5, 3),
    ('value_for_money',5, 3),
    ('fabric_quality', 4, 4),
    ('comfort',        5, 4),
    ('value_for_money',4, 4)
ON CONFLICT DO NOTHING;

-- Helpful Votes
INSERT INTO tbl_helpful_vote (is_helpful, feedback_id, user_id) VALUES
    (TRUE,  1, 3),
    (TRUE,  2, 2),
    (TRUE,  3, 3)
ON CONFLICT DO NOTHING;
