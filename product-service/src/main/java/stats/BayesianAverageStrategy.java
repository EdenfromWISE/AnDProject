package stats;

import org.springframework.stereotype.Component;
import java.util.List;

/**
 * Strategy Pattern — Concrete Strategy 2
 *
 * Bayesian Average: kéo điểm về giá trị trung bình toàn hệ thống (prior)
 * khi số lượng ratings còn ít.
 *
 * Công thức: (C * m + Σ ratings) / (C + n)
 *   C = prior weight (confidence), m = prior mean (điểm trung bình mặc định)
 *   n = số lượng ratings thực tế
 *
 * Ưu điểm: ổn định hơn khi ít data (tránh sản phẩm 1 sao với 1 review chiếm top đáy).
 * Được dùng bởi Rotten Tomatoes, IMDB cho xếp hạng phim.
 */
@Component
public class BayesianAverageStrategy implements IStatsStrategy {

    private static final double PRIOR_WEIGHT = 5.0;  // C: cần ít nhất 5 ratings để có trọng số đáng kể
    private static final double PRIOR_MEAN   = 3.5;  // m: điểm trung lập 3.5/5

    @Override
    public double calculate(List<Integer> ratings) {
        if (ratings == null || ratings.isEmpty()) return PRIOR_MEAN;

        double sum = ratings.stream().mapToInt(Integer::intValue).sum();
        int n = ratings.size();

        double bayesian = (PRIOR_WEIGHT * PRIOR_MEAN + sum) / (PRIOR_WEIGHT + n);
        return Math.round(bayesian * 100.0) / 100.0;
    }

    @Override
    public String strategyName() {
        return "bayesian_average";
    }
}
