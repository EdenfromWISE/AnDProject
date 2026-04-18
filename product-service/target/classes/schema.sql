-- =============================================================
-- SCHEMA: PostgreSQL Production
-- Cấu trúc 9 bảng
-- =============================================================

-- 1. Người dùng
CREATE TABLE IF NOT EXISTS tbl_user (
    id       BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email    VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar   VARCHAR(500),
    role     VARCHAR(50)  NOT NULL DEFAULT 'USER'
);

-- 2. Danh mục đa cấp (Self-referencing)
CREATE TABLE IF NOT EXISTS tbl_category (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    slug        VARCHAR(255) UNIQUE,
    parent_id   BIGINT REFERENCES tbl_category(id) ON DELETE SET NULL
);

-- 3. Thương hiệu
CREATE TABLE IF NOT EXISTS tbl_brand (
    id             BIGSERIAL PRIMARY KEY,
    name           VARCHAR(255) NOT NULL,
    logo_url       VARCHAR(500),
    origin_country VARCHAR(100)
);

-- 4. Sản phẩm
CREATE TABLE IF NOT EXISTS tbl_product (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255)     NOT NULL,
    description TEXT,
    price       DOUBLE PRECISION NOT NULL,
    created_at  TIMESTAMP        DEFAULT NOW(),
    category_id BIGINT REFERENCES tbl_category(id) ON DELETE SET NULL,
    brand_id    BIGINT REFERENCES tbl_brand(id)    ON DELETE SET NULL
);

-- 5. Biến thể sản phẩm
CREATE TABLE IF NOT EXISTS tbl_product_variant (
    id             BIGSERIAL PRIMARY KEY,
    sku            VARCHAR(100)     NOT NULL UNIQUE,
    color          VARCHAR(100),
    size           VARCHAR(50),
    stock_quantity INTEGER          NOT NULL DEFAULT 0,
    price_modifier DOUBLE PRECISION DEFAULT 0,
    product_id     BIGINT           NOT NULL REFERENCES tbl_product(id) ON DELETE CASCADE
);

-- 6. Ảnh sản phẩm
CREATE TABLE IF NOT EXISTS tbl_product_image (
    id         BIGSERIAL PRIMARY KEY,
    image_url  VARCHAR(500) NOT NULL,
    is_primary BOOLEAN      DEFAULT FALSE,
    product_id BIGINT       NOT NULL REFERENCES tbl_product(id) ON DELETE CASCADE
);

-- 7. Feedback
CREATE TABLE IF NOT EXISTS tbl_feedback (
    id                   BIGSERIAL PRIMARY KEY,
    overall_rating       INTEGER   NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    comment              TEXT,
    is_verified_purchase BOOLEAN   DEFAULT FALSE,
    created_at           TIMESTAMP DEFAULT NOW(),
    product_id           BIGINT    NOT NULL REFERENCES tbl_product(id) ON DELETE CASCADE,
    user_id              BIGINT    REFERENCES tbl_user(id) ON DELETE SET NULL
);

-- 8. Đánh giá theo thuộc tính
CREATE TABLE IF NOT EXISTS tbl_feedback_attribute_rating (
    id             BIGSERIAL PRIMARY KEY,
    attribute_name VARCHAR(100) NOT NULL,
    rating         INTEGER      NOT NULL CHECK (rating BETWEEN 1 AND 5),
    feedback_id    BIGINT       NOT NULL REFERENCES tbl_feedback(id) ON DELETE CASCADE
);

-- 9. Vote hữu ích
CREATE TABLE IF NOT EXISTS tbl_helpful_vote (
    id          BIGSERIAL PRIMARY KEY,
    is_helpful  BOOLEAN NOT NULL DEFAULT TRUE,
    feedback_id BIGINT  NOT NULL REFERENCES tbl_feedback(id) ON DELETE CASCADE,
    user_id     BIGINT  NOT NULL REFERENCES tbl_user(id)     ON DELETE CASCADE,
    UNIQUE (feedback_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_category_parent        ON tbl_category(parent_id);
CREATE INDEX IF NOT EXISTS idx_product_category       ON tbl_product(category_id);
CREATE INDEX IF NOT EXISTS idx_product_brand          ON tbl_product(brand_id);
CREATE INDEX IF NOT EXISTS idx_variant_product        ON tbl_product_variant(product_id);
CREATE INDEX IF NOT EXISTS idx_image_product          ON tbl_product_image(product_id);
CREATE INDEX IF NOT EXISTS idx_feedback_product       ON tbl_feedback(product_id);
CREATE INDEX IF NOT EXISTS idx_feedback_user          ON tbl_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_far_feedback           ON tbl_feedback_attribute_rating(feedback_id);
CREATE INDEX IF NOT EXISTS idx_helpful_vote_feedback  ON tbl_helpful_vote(feedback_id);
