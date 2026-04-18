package composite;

/**
 * Composite Pattern — Component Interface
 *
 * Cả leaf (AttributeScore) và composite (CompositeScore) đều implement interface này.
 * Cho phép tính điểm tổng hợp từ nhiều chiều đánh giá theo cấu trúc cây.
 */
public interface IScoreComponent {
    double getScore();
    String getName();
    String describe(int indent);
}
