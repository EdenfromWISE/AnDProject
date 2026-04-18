package ranking;

import composite.AttributeScore;
import composite.CompositeScore;
import composite.IScoreComponent;
import dto.AttributeStatsDto;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Template Method — Default fallback khi không có ranking template cho category.
 * Dùng trung bình đơn giản của tất cả attributes với weight bằng nhau.
 */
@Component
public class DefaultFeedbackRanking extends FeedbackRankingTemplate {

    @Override
    public String supportedCategory() {
        return "default";
    }

    @Override
    protected Map<Long, IScoreComponent> buildScoreTree(
        List<Long> productIds,
        Map<Long, List<AttributeStatsDto>> statsMap
    ) {
        Map<Long, IScoreComponent> result = new HashMap<>();

        for (Long id : productIds) {
            List<AttributeStatsDto> stats = statsMap.getOrDefault(id, List.of());
            CompositeScore total = new CompositeScore("Tổng điểm", 1.0);

            if (stats.isEmpty()) {
                // Không có attribute data: dùng điểm tổng thể mặc định (prior)
                total.add(new AttributeScore("overall", 3.5, 1.0));
            } else {
                double equalWeight = 1.0 / stats.size();
                for (AttributeStatsDto s : stats) {
                    total.add(new AttributeScore(s.getAttributeName(), s.getBayesianAvg(), equalWeight));
                }
            }

            result.put(id, total);
        }

        return result;
    }

    @Override
    protected List<String> getScoringDimensions() {
        return List.of("Tất cả thuộc tính (trọng số bằng nhau)");
    }
}
