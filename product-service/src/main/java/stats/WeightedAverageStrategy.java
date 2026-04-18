package stats;

import org.springframework.stereotype.Component;
import java.util.List;

/**
 * Strategy Pattern — Concrete Strategy 1
 *
 * Trung bình có trọng số: ratings gần đây (index cao hơn) được trọng số cao hơn.
 * Trọng số tuyến tính: w_i = i + 1 (rating đầu tiên = 1, cuối = n).
 *
 * Ưu điểm: phản ánh xu hướng mới nhất của sản phẩm.
 * Nhược điểm: bất ổn khi ít dữ liệu.
 */
@Component
public class WeightedAverageStrategy implements IStatsStrategy {

    @Override
    public double calculate(List<Integer> ratings) {
        if (ratings == null || ratings.isEmpty()) return 0.0;

        double weightedSum = 0.0;
        double totalWeight = 0.0;

        for (int i = 0; i < ratings.size(); i++) {
            double weight = i + 1; // weight tăng dần theo thứ tự thời gian
            weightedSum += ratings.get(i) * weight;
            totalWeight += weight;
        }

        return Math.round((weightedSum / totalWeight) * 100.0) / 100.0;
    }

    @Override
    public String strategyName() {
        return "weighted_average";
    }
}
