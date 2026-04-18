package entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity: tbl_feedback_attribute_rating
 *
 * Quan hệ:
 *  - feedback_id: FK → tbl_feedback (phía N giữ FK)
 */
@Entity
@Table(name = "tbl_feedback_attribute_rating")
@Data
@NoArgsConstructor
public class FeedbackAttributeRating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String attributeName;

    @Column(nullable = false)
    private Integer rating; // 1-5

    /**
     * Quan hệ N-1 với tbl_feedback.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feedback_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Feedback feedback;
}
