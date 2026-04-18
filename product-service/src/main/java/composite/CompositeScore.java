package composite;

import java.util.ArrayList;
import java.util.List;

/**
 * Composite Pattern — Composite
 *
 * Nhóm nhiều IScoreComponent con lại thành một nhóm có tên.
 * Điểm của nhóm = tổng điểm của tất cả con (đã nhân weight).
 *
 * Ví dụ cấu trúc:
 *   CompositeScore("Total")
 *     ├── CompositeScore("Chất lượng", weight=0.5)
 *     │     ├── AttributeScore("durability", 4.2, weight=0.6)
 *     │     └── AttributeScore("build_quality", 3.8, weight=0.4)
 *     └── CompositeScore("Giá trị", weight=0.5)
 *           ├── AttributeScore("value_for_money", 4.0, weight=0.7)
 *           └── AttributeScore("after_sale", 3.5, weight=0.3)
 */
public class CompositeScore implements IScoreComponent {

    private final String name;
    private final double groupWeight;
    private final List<IScoreComponent> children = new ArrayList<>();

    public CompositeScore(String name, double groupWeight) {
        this.name = name;
        this.groupWeight = groupWeight;
    }

    public CompositeScore add(IScoreComponent component) {
        children.add(component);
        return this;
    }

    @Override
    public double getScore() {
        double total = children.stream().mapToDouble(IScoreComponent::getScore).sum();
        return total * groupWeight;
    }

    public double getRawScore() {
        return children.stream().mapToDouble(IScoreComponent::getScore).sum();
    }

    @Override
    public String getName() {
        return name;
    }

    public List<IScoreComponent> getChildren() {
        return children;
    }

    @Override
    public String describe(int indent) {
        StringBuilder sb = new StringBuilder();
        sb.append(" ".repeat(indent)).append(name)
          .append(" (group_weight=").append(groupWeight)
          .append(", score=").append(String.format("%.2f", getScore())).append(")\n");
        for (IScoreComponent child : children) {
            sb.append(child.describe(indent + 2)).append("\n");
        }
        return sb.toString().stripTrailing();
    }
}
