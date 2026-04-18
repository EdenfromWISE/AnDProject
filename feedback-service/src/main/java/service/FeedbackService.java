package service;

import dto.FeedbackStatsDto;
import entity.Feedback;
import repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository repository;

    public Feedback save(Feedback feedback) {
        return repository.save(feedback);
    }

    public List<Feedback> getByProductId(Long productId) {
        return repository.findByProductId(productId);
    }

    public FeedbackStatsDto getStats(Long productId) {
        List<Feedback> feedbacks = repository.findByProductId(productId);
        double avg = feedbacks.stream()
                .mapToInt(Feedback::getRating)
                .average()
                .orElse(0.0);

        Map<Integer, Long> distribution = feedbacks.stream()
                .collect(Collectors.groupingBy(Feedback::getRating, Collectors.counting()));

        // Đảm bảo đủ 5 mức dù không có feedback
        for (int i = 1; i <= 5; i++) {
            distribution.putIfAbsent(i, 0L);
        }

        return new FeedbackStatsDto(productId, avg, (long) feedbacks.size(), distribution);
    }
}
