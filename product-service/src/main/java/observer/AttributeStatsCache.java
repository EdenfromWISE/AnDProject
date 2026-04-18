package observer;

import dto.AttributeStatsDto;
import org.springframework.stereotype.Component;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Observer Pattern — In-memory cache cho attribute stats.
 *
 * Cache được cập nhật bởi AttributeStatsObserver khi nhận FeedbackSubmittedEvent.
 * RankingService đọc từ cache này để tính điểm xếp hạng.
 */
@Component
public class AttributeStatsCache {

    // productId -> List<AttributeStatsDto>
    private final Map<Long, List<AttributeStatsDto>> cache = new ConcurrentHashMap<>();

    public void put(Long productId, List<AttributeStatsDto> stats) {
        cache.put(productId, stats);
    }

    public List<AttributeStatsDto> get(Long productId) {
        return cache.getOrDefault(productId, Collections.emptyList());
    }

    public void invalidate(Long productId) {
        cache.remove(productId);
    }

    public boolean has(Long productId) {
        return cache.containsKey(productId);
    }
}
