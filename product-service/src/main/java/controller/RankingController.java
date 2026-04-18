package controller;

import dto.RankingResultDto;
import entity.Category;
import entity.Product;
import ranking.FeedbackRankingFactory;
import ranking.FeedbackRankingTemplate;
import repository.CategoryRepository;
import repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ranking")
@CrossOrigin(origins = "*")
public class RankingController {

    @Autowired
    private FeedbackRankingFactory rankingFactory;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    /**
     * GET /api/ranking/compare?ids=1,2,3
     *
     * Xếp hạng danh sách sản phẩm dựa trên phản hồi đa chiều.
     * Tự động chọn ranking template theo root category của sản phẩm.
     */
    @GetMapping("/compare")
    public RankingResultDto compareByFeedback(@RequestParam String ids) {
        List<Long> productIds = Arrays.stream(ids.split(","))
            .map(String::trim)
            .map(Long::parseLong)
            .collect(Collectors.toList());

        List<Product> products = productRepository.findAllById(productIds);

        Map<Long, String> productNames = products.stream()
            .collect(Collectors.toMap(Product::getId, Product::getName));

        // Đi lên cây danh mục để tìm root category
        String rootCategory = products.stream()
            .filter(p -> p.getCategory() != null)
            .map(p -> resolveRootCategory(p.getCategory()))
            .findFirst()
            .orElse("default");

        FeedbackRankingTemplate template = rankingFactory.getRanking(rootCategory);
        return template.rank(productIds, productNames);
    }

    /**
     * GET /api/ranking/top?categoryId=1&limit=5
     *
     * Lấy top N sản phẩm theo điểm feedback trong một category.
     */
    @GetMapping("/top")
    public RankingResultDto topByCategory(
        @RequestParam Long categoryId,
        @RequestParam(defaultValue = "5") int limit
    ) {
        // Lấy sản phẩm trong category này VÀ tất cả sub-category
        List<Long> allCategoryIds = collectCategoryTree(categoryId);
        List<Product> products = allCategoryIds.stream()
            .flatMap(cid -> productRepository.findByCategoryId(cid).stream())
            .distinct()
            .limit(limit)
            .collect(Collectors.toList());

        List<Long> productIds = products.stream().map(Product::getId).collect(Collectors.toList());
        Map<Long, String> productNames = products.stream()
            .collect(Collectors.toMap(Product::getId, Product::getName));

        String rootCategory = categoryRepository.findById(categoryId)
            .map(c -> resolveRootCategory(c))
            .orElse("default");

        FeedbackRankingTemplate template = rankingFactory.getRanking(rootCategory);
        return template.rank(productIds, productNames);
    }

    /**
     * Đi lên cây category để tìm root (parent == null).
     * Có giới hạn depth để tránh infinite loop nếu có cycle trong data.
     */
    private String resolveRootCategory(Category category) {
        if (category == null) return "default";
        Category current = category;
        for (int depth = 0; depth < 10; depth++) {
            // Load parent từ DB nếu chưa có
            Category loaded = categoryRepository.findById(current.getId()).orElse(null);
            if (loaded == null) return current.getName();

            Category parent = loaded.getParent();
            if (parent == null) {
                // Đây là root
                return loaded.getName();
            }
            current = parent;
        }
        return current.getName();
    }

    /** Thu thập ID của category và tất cả sub-category (BFS). */
    private List<Long> collectCategoryTree(Long rootId) {
        List<Long> result = new ArrayList<>();
        Queue<Long> queue = new LinkedList<>();
        queue.add(rootId);
        while (!queue.isEmpty()) {
            Long id = queue.poll();
            result.add(id);
            categoryRepository.findByParentId(id).forEach(c -> queue.add(c.getId()));
        }
        return result;
    }
}
