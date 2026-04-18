package repository;

import entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    // Spring Data tự sinh JOIN qua product.id nhờ quy ước tên phương thức
    List<Feedback> findByProduct_Id(Long productId);

    @Query("SELECT AVG(f.overallRating) FROM Feedback f WHERE f.product.id = :productId")
    Double avgRatingByProductId(@Param("productId") Long productId);

    long countByProduct_Id(Long productId);
}
