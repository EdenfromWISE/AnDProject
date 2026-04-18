package composite;

/**
 * Composite Pattern — Leaf
 *
 * Điểm của một thuộc tính đơn lẻ (ví dụ: "durability" = 4.2).
 * Không có con, chỉ giữ giá trị điểm thực.
 */
public class AttributeScore implements IScoreComponent {

    private final String name;
    private final double score;
    private final double weight;

    public AttributeScore(String name, double score, double weight) {
        this.name = name;
        this.score = score;
        this.weight = weight;
    }

    @Override
    public double getScore() {
        return score * weight;
    }

    public double getRawScore() {
        return score;
    }

    public double getWeight() {
        return weight;
    }

    @Override
    public String getName() {
        return name;
    }

    @Override
    public String describe(int indent) {
        return " ".repeat(indent) + name + ": " + String.format("%.2f", score)
               + " (weight=" + weight + ", weighted=" + String.format("%.2f", getScore()) + ")";
    }
}
