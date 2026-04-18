-- =============================================================
-- SCHEMA: H2 Dev Compatibility
-- =============================================================

DROP TABLE IF EXISTS tbl_helpful_vote;
DROP TABLE IF EXISTS tbl_feedback_attribute_rating;
DROP TABLE IF EXISTS tbl_feedback;
DROP TABLE IF EXISTS tbl_product_image;
DROP TABLE IF EXISTS tbl_product_variant;
DROP TABLE IF EXISTS tbl_product;
DROP TABLE IF EXISTS tbl_brand;
DROP TABLE IF EXISTS tbl_category;
DROP TABLE IF EXISTS tbl_user;

CREATE TABLE tbl_user (
    id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email    VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar   VARCHAR(500),
    role     VARCHAR(50)  NOT NULL DEFAULT 'USER'
);

CREATE TABLE tbl_category (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    slug        VARCHAR(255) UNIQUE,
    parent_id   BIGINT REFERENCES tbl_category(id)
);

CREATE TABLE tbl_brand (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(255) NOT NULL,
    logo_url       VARCHAR(500),
    origin_country VARCHAR(100)
);

CREATE TABLE tbl_product (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255)     NOT NULL,
    description TEXT,
    price       DOUBLE PRECISION NOT NULL,
    created_at  TIMESTAMP        DEFAULT NOW(),
    category_id BIGINT REFERENCES tbl_category(id),
    brand_id    BIGINT REFERENCES tbl_brand(id)
);

CREATE TABLE tbl_product_variant (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku            VARCHAR(100)     NOT NULL UNIQUE,
    color          VARCHAR(100),
    size           VARCHAR(50),
    stock_quantity INTEGER          NOT NULL DEFAULT 0,
    price_modifier DOUBLE PRECISION DEFAULT 0,
    product_id     BIGINT           NOT NULL REFERENCES tbl_product(id)
);

CREATE TABLE tbl_product_image (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    image_url  VARCHAR(500) NOT NULL,
    is_primary BOOLEAN      DEFAULT FALSE,
    product_id BIGINT       NOT NULL REFERENCES tbl_product(id)
);

CREATE TABLE tbl_feedback (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    overall_rating       INTEGER   NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    comment              TEXT,
    is_verified_purchase BOOLEAN   DEFAULT FALSE,
    created_at           TIMESTAMP DEFAULT NOW(),
    product_id           BIGINT    NOT NULL REFERENCES tbl_product(id),
    user_id              BIGINT    REFERENCES tbl_user(id)
);

CREATE TABLE tbl_feedback_attribute_rating (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    attribute_name VARCHAR(100) NOT NULL,
    rating         INTEGER      NOT NULL CHECK (rating BETWEEN 1 AND 5),
    feedback_id    BIGINT       NOT NULL REFERENCES tbl_feedback(id)
);

CREATE TABLE tbl_helpful_vote (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    is_helpful  BOOLEAN NOT NULL DEFAULT TRUE,
    feedback_id BIGINT  NOT NULL REFERENCES tbl_feedback(id),
    user_id     BIGINT  NOT NULL REFERENCES tbl_user(id),
    UNIQUE (feedback_id, user_id)
);
