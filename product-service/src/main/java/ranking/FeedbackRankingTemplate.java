package ranking;

import composite.CompositeScore;
import composite.AttributeScore;
import composite.IScoreComponent;
import dto.AttributeStatsDto;
import dto.ProductRankingDto;
import dto.RankingResultDto;
import observer.AttributeStatsCache;
import repository.FeedbackAttributeRatingRepository;
import stats.BayesianAverageStrategy;

import org.springframework.beans.factory.annotation.Autowired;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Template Method Pattern — Abstract Template
 *
 * Định nghĩa skeleton của thuật toán xếp hạng sản phẩm theo phản hồi.
 * Các bước cố định: collectStats → buildScoreTree → normalizeScores → rank
 * Bước thay đổi theo category: buildScoreTree() (abstract)
 *
 * Mỗi category (Electronics, Fashion) override buildScoreTree() để
 * định nghĩa cách gộp attributes và trọng số riêng.
 */
public abstract class FeedbackRankingTemplate {

    @Autowired
    protected AttributeStatsCache statsCache;

    @Autowired
    protected FeedbackAttributeRatingRepository attributeRatingRepo;

    @Autowired
    protected BayesianAverageStrategy bayesianStrategy;

    // ── Template Method (final — không được override) ──────────────────────
    public final RankingResultDto rank(List<Long> productIds, Map<Long, String> productNames) {
        // Bước 1: Thu thập stats (từ cache hoặc tính lại)
        Map<Long, List<AttributeStatsDto>> statsMap = collectStats(productIds);

        // Bước 2: Xây cây điểm Composite cho từng sản phẩm (abstract — category-specific)
        Map<Long, IScoreComponent> scoreTree = buildScoreTree(productIds, statsMap);

        // Bước 3: Tính điểm tổng và breakdown
        List<ProductRankingDto> rankings = computeRankings(productIds, productNames, scoreTree);

        // Bước 4: Sort và gán rank
        rankings.sort(Comparator.comparingDouble(ProductRankingDto::getTotalScore).reversed());
        for (int i = 0; i < rankings.size(); i++) {
            rankings.get(i).setRank(i + 1);
        }

        return new RankingResultDto(supportedCategory(), rankings, getScoringDimensions());
    }

    // ── Abstract steps (subclass implements) ───────────────────────────────

    /** Tên category mà template này xử lý. */
    public abstract String supportedCategory();

    /**
     * Xây cây điểm Composite cho từng sản phẩm.
     * Subclass quyết định: nhóm attributes nào, trọng số ra sao.
     */
    protected abstract Map<Long, IScoreComponent> buildScoreTree(
        List<Long> productIds,
        Map<Long, List<AttributeStatsDto>> statsMap
    );

    /** Danh sách các chiều được dùng để tính điểm (cho UI hiển thị). */
    protected abstract List<String> getScoringDimensions();

    // ── Concrete steps (dùng chung) ─────────────────────────────────────────

    protected Map<Long, List<AttributeStatsDto>> collectStats(List<Long> productIds) {
        Map<Long, List<AttributeStatsDto>> result = new HashMap<>();
        for (Long id : productIds) {
            List<AttributeStatsDto> cached = statsCache.get(id);
            if (!cached.isEmpty()) {
                result.put(id, cached);
            } else {
                // Tính từ DB nếu cache miss
                result.put(id, computeStatsFromDb(id));
            }
        }
        return result;
    }

    protected List<AttributeStatsDto> computeStatsFromDb(Long productId) {
        var allRatings = attributeRatingRepo.findByProductId(productId);
        Map<String, List<Integer>> grouped = allRatings.stream()
            .collect(Collectors.groupingBy(
                r -> r.getAttributeName(),
                Collectors.mapping(r -> r.getRating(), Collectors.toList())
            ));

        return grouped.entrySet().stream()
            .map(e -> new AttributeStatsDto(
                e.getKey(),
                simpleAvg(e.getValue()),
                bayesianStrategy.calculate(e.getValue()),
                (long) e.getValue().size()
            ))
            .collect(Collectors.toList());
    }

    private double simpleAvg(List<Integer> ratings) {
        return ratings.stream().mapToInt(Integer::intValue).average().orElse(0.0);
    }

    protected List<ProductRankingDto> computeRankings(
        List<Long> productIds,
        Map<Long, String> productNames,
        Map<Long, IScoreComponent> scoreTree
    ) {
        List<ProductRankingDto> result = new ArrayList<>();
        for (Long id : productIds) {
            IScoreComponent tree = scoreTree.get(id);
            if (tree == null) continue;

            Map<String, Double> breakdown = new LinkedHashMap<>();
            if (tree instanceof CompositeScore cs) {
                for (IScoreComponent child : cs.getChildren()) {
                    breakdown.put(child.getName(), Math.round(child.getScore() * 100.0) / 100.0);
                }
            }

            result.add(new ProductRankingDto(
                id,
                productNames.getOrDefault(id, "Product " + id),
                Math.round(tree.getScore() * 100.0) / 100.0,
                breakdown,
                0 // will be set after sort
            ));
        }
        return result;
    }

    // Helper: lấy Bayesian score của một attribute từ stats list
    protected double getAttrScore(List<AttributeStatsDto> stats, String attrName) {
        return stats.stream()
            .filter(s -> s.getAttributeName().equalsIgnoreCase(attrName))
            .mapToDouble(AttributeStatsDto::getBayesianAvg)
            .findFirst()
            .orElse(3.5); // prior mean nếu không có data
    }
}
