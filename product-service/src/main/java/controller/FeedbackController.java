package controller;

import dto.AttributeStatsDto;
import dto.FeedbackStatsDto;
import dto.FeedbackSubmitDto;
import entity.Feedback;
import exception.ValidationException;
import service.FeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedbacks")
@CrossOrigin(origins = "*")
public class FeedbackController {

    @Autowired
    private FeedbackService feedbackService;

    /** Submit feedback đơn giản (backward compat) */
    @PostMapping
    public Feedback submit(@RequestBody Feedback feedback) {
        return feedbackService.save(feedback);
    }

    /**
     * Submit feedback đa chiều với attribute ratings.
     * Đi qua Chain of Responsibility validation.
     *
     * Body: { productId, username, rating, comment, attributeRatings: { "durability": 4, ... } }
     */
    @PostMapping("/multi")
    public ResponseEntity<?> submitMulti(@RequestBody FeedbackSubmitDto dto) {
        try {
            Feedback saved = feedbackService.submitWithAttributes(dto);
            return ResponseEntity.ok(saved);
        } catch (ValidationException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/product/{productId}")
    public List<Feedback> getByProduct(@PathVariable Long productId) {
        return feedbackService.getByProductId(productId);
    }

    @GetMapping("/product/{productId}/stats")
    public FeedbackStatsDto getStats(@PathVariable Long productId) {
        return feedbackService.getStats(productId);
    }

    /**
     * GET /api/feedbacks/product/{productId}/attribute-stats
     *
     * Trả về thống kê điểm theo từng chiều thuộc tính (weighted avg + Bayesian avg).
     */
    @GetMapping("/product/{productId}/attribute-stats")
    public List<AttributeStatsDto> getAttributeStats(@PathVariable Long productId) {
        return feedbackService.getAttributeStats(productId);
    }
}
