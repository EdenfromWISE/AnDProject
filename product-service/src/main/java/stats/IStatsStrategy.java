package stats;

import java.util.List;

/**
 * Strategy Pattern — Interface
 *
 * Định nghĩa thuật toán tính điểm trung bình từ danh sách ratings.
 * Có thể swap giữa WeightedAverage và BayesianAverage mà không thay đổi caller.
 */
public interface IStatsStrategy {
    double calculate(List<Integer> ratings);
    String strategyName();
}
