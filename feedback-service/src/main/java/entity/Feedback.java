package entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * Entity: tbl_feedback (feedback-service)
 *
 * Trong kiến trúc microservice, product_id và user_id được lưu dưới dạng
 * Long column (không phải JPA FK object) vì Product và User thuộc
 * bounded context của product-service.
 */
@Entity
@Table(name = "tbl_feedback")
@Data
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long productId;   // FK → tbl_product (cross-service, lưu dạng Long)

    private Long userId;      // FK → tbl_user (nullable — hỗ trợ ẩn danh)

    @Column(nullable = false)
    private Integer overallRating; // 1-5

    @Column(columnDefinition = "TEXT")
    private String comment;

    private Boolean isVerifiedPurchase;

    private LocalDateTime createdAt = LocalDateTime.now();
}
