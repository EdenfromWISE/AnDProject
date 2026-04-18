package controller;

import entity.Feedback;
import entity.HelpfulVote;
import entity.User;
import repository.FeedbackRepository;
import repository.HelpfulVoteRepository;
import repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/feedbacks/{feedbackId}/vote")
@CrossOrigin(origins = "*")
public class HelpfulVoteController {

    @Autowired private HelpfulVoteRepository voteRepository;
    @Autowired private FeedbackRepository    feedbackRepository;
    @Autowired private UserRepository        userRepository;

    /** Lấy số lượt "Hữu ích" của một feedback */
    @GetMapping
    public Map<String, Long> getCount(@PathVariable Long feedbackId) {
        long count = voteRepository.countByFeedback_IdAndIsHelpfulTrue(feedbackId);
        return Map.of("helpfulCount", count);
    }

    /** Vote hữu ích — userId truyền qua query param (đơn giản hoá, chưa có auth) */
    @PostMapping
    public ResponseEntity<?> vote(
            @PathVariable Long feedbackId,
            @RequestParam Long userId) {

        if (voteRepository.existsByFeedback_IdAndUser_Id(feedbackId, userId)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Bạn đã vote cho đánh giá này rồi."));
        }

        Feedback feedback = feedbackRepository.findById(feedbackId).orElse(null);
        User     user     = userRepository.findById(userId).orElse(null);
        if (feedback == null || user == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Không tìm thấy feedback hoặc user."));
        }

        HelpfulVote vote = new HelpfulVote();
        vote.setFeedback(feedback);
        vote.setUser(user);
        vote.setIsHelpful(true);
        voteRepository.save(vote);

        long newCount = voteRepository.countByFeedback_IdAndIsHelpfulTrue(feedbackId);
        return ResponseEntity.ok(Map.of("helpfulCount", newCount));
    }
}
