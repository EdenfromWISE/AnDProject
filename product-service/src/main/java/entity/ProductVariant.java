package entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tbl_product_variant")
@Data
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String sku;

    private String color;

    private String size;

    @Column(nullable = false)
    private Integer stockQuantity;

    private Double priceModifier;

    /**
     * Quan hệ N-1 với tbl_product.
     * @JsonIgnore tránh vòng lặp khi serialize ProductVariant → Product → variants → ...
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
}
