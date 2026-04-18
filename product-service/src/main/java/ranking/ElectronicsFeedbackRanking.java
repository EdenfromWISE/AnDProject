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
 * Template Method — Concrete Template cho Electronics
 *
 * Trọng số scoring cho Electronics:
 *   - Hiệu năng (performance)    40%: performance(0.6), battery_life(0.4)
 *   - Độ bền (durability)        30%: durability(0.7), build_quality(0.3)
 *   - Giá trị (value)            30%: value_for_money(0.6), after_sale_service(0.4)
 */
@Component
public class ElectronicsFeedbackRanking extends FeedbackRankingTemplate {

    @Override
    public String supportedCategory() {
        return "Điện tử";
    }

    @Override
    protected Map<Long, IScoreComponent> buildScoreTree(
        List<Long> productIds,
        Map<Long, List<AttributeStatsDto>> statsMap
    ) {
        Map<Long, IScoreComponent> result = new HashMap<>();

        for (Long id : productIds) {
            List<AttributeStatsDto> stats = statsMap.getOrDefault(id, List.of());

            CompositeScore performance = new CompositeScore("Hiệu năng", 0.40)
                .add(new AttributeScore("performance",   getAttrScore(stats, "performance"),   0.60))
                .add(new AttributeScore("battery_life",  getAttrScore(stats, "battery_life"),  0.40));

            CompositeScore durability = new CompositeScore("Độ bền", 0.30)
                .add(new AttributeScore("durability",    getAttrScore(stats, "durability"),    0.70))
                .add(new AttributeScore("build_quality", getAttrScore(stats, "build_quality"), 0.30));

            CompositeScore value = new CompositeScore("Giá trị", 0.30)
                .add(new AttributeScore("value_for_money",    getAttrScore(stats, "value_for_money"),    0.60))
                .add(new AttributeScore("after_sale_service", getAttrScore(stats, "after_sale_service"), 0.40));

            CompositeScore total = new CompositeScore("Tổng điểm", 1.0)
                .add(performance)
                .add(durability)
                .add(value);

            result.put(id, total);
        }

        return result;
    }

    @Override
    protected List<String> getScoringDimensions() {
        return List.of("Hiệu năng 40%", "Độ bền 30%", "Giá trị 30%");
    }
}
