package observer;

import dto.AttributeStatsDto;
import entity.FeedbackAttributeRating;
import event.FeedbackSubmittedEvent;
import repository.FeedbackAttributeRatingRepository;
import stats.BayesianAverageStrategy;
import stats.WeightedAverageStrategy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Observer Pattern — Concrete Observer
 *
 * Lắng nghe FeedbackSubmittedEvent, tính lại thống kê attribute cho sản phẩm
 * và cập nhật vào AttributeStatsCache.
 */
@Component
public class AttributeStatsObserver {

    @Autowired
    private FeedbackAttributeRatingRepository attributeRatingRepo;

    @Autowired
    private AttributeStatsCache cache;

    @Autowired
    private WeightedAverageStrategy weightedAvgStrategy;

    @Autowired
    private BayesianAverageStrategy bayesianAvgStrategy;

    @EventListener
    public void onFeedbackSubmitted(FeedbackSubmittedEvent event) {
        // Lấy productId qua quan hệ FK thay vì field nguyên thủy
        Long productId = event.getFeedback().getProduct().getId();

        List<FeedbackAttributeRating> allRatings = attributeRatingRepo.findByProductId(productId);

        Map<String, List<Integer>> grouped = allRatings.stream()
            .collect(Collectors.groupingBy(
                FeedbackAttributeRating::getAttributeName,
                Collectors.mapping(FeedbackAttributeRating::getRating, Collectors.toList())
            ));

        List<AttributeStatsDto> stats = grouped.entrySet().stream()
            .map(entry -> {
                String attrName = entry.getKey();
                List<Integer> ratings = entry.getValue();
                return new AttributeStatsDto(
                    attrName,
                    weightedAvgStrategy.calculate(ratings),
                    bayesianAvgStrategy.calculate(ratings),
                    (long) ratings.size()
                );
            })
            .sorted((a, b) -> a.getAttributeName().compareTo(b.getAttributeName()))
            .collect(Collectors.toList());

        cache.put(productId, stats);
    }
}
