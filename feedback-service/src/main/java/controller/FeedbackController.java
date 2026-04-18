package controller;

import dto.FeedbackStatsDto;
import entity.Feedback;
import service.FeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/feedbacks")
public class FeedbackController {

    @Autowired
    private FeedbackService feedbackService;

    @PostMapping
    public Feedback submit(@RequestBody Feedback feedback) {
        return feedbackService.save(feedback);
    }

    @GetMapping("/product/{productId}")
    public List<Feedback> getByProduct(@PathVariable Long productId) {
        return feedbackService.getByProductId(productId);
    }

    @GetMapping("/product/{productId}/stats")
    public FeedbackStatsDto getStats(@PathVariable Long productId) {
        return feedbackService.getStats(productId);
    }
}
