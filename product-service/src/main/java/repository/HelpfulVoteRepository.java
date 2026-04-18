package repository;

import entity.HelpfulVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface HelpfulVoteRepository extends JpaRepository<HelpfulVote, Long> {
    long countByFeedback_IdAndIsHelpfulTrue(Long feedbackId);
    boolean existsByFeedback_IdAndUser_Id(Long feedbackId, Long userId);
}
