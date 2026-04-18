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
 * Template Method — Concrete Template cho Fashion
 *
 * Trọng số scoring cho Fashion:
 *   - Ngoại quan (appearance)    35%: design(0.5), color_variety(0.3), packaging(0.2)
 *   - Chất liệu (material)       35%: fabric_quality(0.6), comfort(0.4)
 *   - Giá trị (value)            30%: value_for_money(0.7), durability(0.3)
 */
@Component
public class FashionFeedbackRanking extends FeedbackRankingTemplate {

    @Override
    public String supportedCategory() {
        return "Thời trang";
    }

    @Override
    protected Map<Long, IScoreComponent> buildScoreTree(
        List<Long> productIds,
        Map<Long, List<AttributeStatsDto>> statsMap
    ) {
        Map<Long, IScoreComponent> result = new HashMap<>();

        for (Long id : productIds) {
            List<AttributeStatsDto> stats = statsMap.getOrDefault(id, List.of());

            CompositeScore appearance = new CompositeScore("Ngoại quan", 0.35)
                .add(new AttributeScore("design",        getAttrScore(stats, "design"),        0.50))
                .add(new AttributeScore("color_variety", getAttrScore(stats, "color_variety"), 0.30))
                .add(new AttributeScore("packaging",     getAttrScore(stats, "packaging"),     0.20));

            CompositeScore material = new CompositeScore("Chất liệu", 0.35)
                .add(new AttributeScore("fabric_quality", getAttrScore(stats, "fabric_quality"), 0.60))
                .add(new AttributeScore("comfort",        getAttrScore(stats, "comfort"),        0.40));

            CompositeScore value = new CompositeScore("Giá trị", 0.30)
                .add(new AttributeScore("value_for_money", getAttrScore(stats, "value_for_money"), 0.70))
                .add(new AttributeScore("durability",      getAttrScore(stats, "durability"),      0.30));

            CompositeScore total = new CompositeScore("Tổng điểm", 1.0)
                .add(appearance)
                .add(material)
                .add(value);

            result.put(id, total);
        }

        return result;
    }

    @Override
    protected List<String> getScoringDimensions() {
        return List.of("Ngoại quan (35%)", "Chất liệu (35%)", "Giá trị (30%)");
    }
}
