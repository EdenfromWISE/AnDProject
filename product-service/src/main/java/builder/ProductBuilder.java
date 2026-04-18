package builder;

import entity.Brand;
import entity.Category;
import entity.Product;
import java.time.LocalDateTime;

/**
 * BUILDER PATTERN
 *
 * Tách biệt logic khởi tạo Product khỏi business logic trong Facade.
 * Fluent API — các setter trả về this để chain được:
 *
 *   Product p = new ProductBuilder()
 *       .setName("iPhone 15 Pro")
 *       .setPrice(25_000_000.0)
 *       .setDescription("Smartphone Apple chip A17 Pro")
 *       .setCategory(categoryEntity)
 *       .setBrand(brandEntity)
 *       .build();
 */
public class ProductBuilder {

    private final Product product = new Product();

    public ProductBuilder setName(String name) {
        product.setName(name);
        return this;
    }

    public ProductBuilder setPrice(Double price) {
        product.setPrice(price);
        return this;
    }

    public ProductBuilder setDescription(String description) {
        product.setDescription(description);
        return this;
    }

    /**
     * Gán danh mục bằng Category entity (FK → tbl_category).
     */
    public ProductBuilder setCategory(Category category) {
        product.setCategory(category);
        return this;
    }

    /**
     * Gán thương hiệu bằng Brand entity (FK → tbl_brand).
     */
    public ProductBuilder setBrand(Brand brand) {
        product.setBrand(brand);
        return this;
    }

    public ProductBuilder setCreatedAt(LocalDateTime createdAt) {
        product.setCreatedAt(createdAt);
        return this;
    }

    /** Trả về Product đã được cấu hình đầy đủ. */
    public Product build() {
        if (product.getCreatedAt() == null) {
            product.setCreatedAt(LocalDateTime.now());
        }
        return product;
    }
}
