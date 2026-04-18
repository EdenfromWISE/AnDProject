package ranking;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Factory Pattern — Self-building registry
 *
 * Spring inject toàn bộ FeedbackRankingTemplate beans vào đây.
 * Factory tự xây registry từ supportedCategory() → không cần if-else.
 *
 * Open/Closed: thêm category mới chỉ cần tạo subclass mới, factory tự nhận.
 */
@Component
public class FeedbackRankingFactory {

    private final Map<String, FeedbackRankingTemplate> registry;
    private final FeedbackRankingTemplate defaultTemplate;

    @Autowired
    public FeedbackRankingFactory(List<FeedbackRankingTemplate> templates) {
        this.registry = templates.stream()
            .filter(t -> !t.supportedCategory().equals("default"))
            .collect(Collectors.toMap(
                t -> t.supportedCategory().toLowerCase(),
                Function.identity()
            ));

        this.defaultTemplate = templates.stream()
            .filter(t -> t.supportedCategory().equals("default"))
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("DefaultFeedbackRanking bean not found"));
    }

    public FeedbackRankingTemplate getRanking(String categoryName) {
        if (categoryName == null) return defaultTemplate;
        return registry.getOrDefault(categoryName.toLowerCase(), defaultTemplate);
    }
}
