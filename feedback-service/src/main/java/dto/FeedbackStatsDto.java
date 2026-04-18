package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.Map;

@Data
@AllArgsConstructor
public class FeedbackStatsDto {
    private Long productId;
    private Double avgRating;
    private Long totalCount;
    private Map<Integer, Long> ratingDistribution; // {1: count, 2: count, ...}
}
