package repository;

import entity.FeedbackAttributeRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FeedbackAttributeRatingRepository extends JpaRepository<FeedbackAttributeRating, Long> {

    // Spring Data tự sinh JOIN qua feedback.id
    List<FeedbackAttributeRating> findByFeedback_Id(Long feedbackId);

    // Lấy tất cả attribute ratings cho một product (qua join feedbacks)
    @Query("""
        SELECT far FROM FeedbackAttributeRating far
        WHERE far.feedback.id IN (
            SELECT f.id FROM Feedback f WHERE f.product.id = :productId
        )
    """)
    List<FeedbackAttributeRating> findByProductId(Long productId);
}
