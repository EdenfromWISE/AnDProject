package entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * Entity: tbl_feedback
 *
 * Quan hệ:
 *  - product_id: FK → tbl_product  (bắt buộc)
 *  - user_id:    FK → tbl_user     (nullable — hỗ trợ đánh giá ẩn danh)
 */
@Entity
@Table(name = "tbl_feedback")
@Data
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer overallRating; // 1-5

    @Column(columnDefinition = "TEXT")
    private String comment;

    private Boolean isVerifiedPurchase;

    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Quan hệ N-1 với tbl_product.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Product product;

    /**
     * Quan hệ N-1 với tbl_user.
     * Nullable — cho phép đánh giá ẩn danh.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User user;
}
