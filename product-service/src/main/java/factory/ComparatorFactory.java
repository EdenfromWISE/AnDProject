package factory;

import comparator.ProductComparatorTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * FACTORY METHOD PATTERN — Concrete Factory
 *
 * Đóng gói logic "tạo đúng Comparator cho đúng ngành hàng".
 * Client (Facade/Controller) chỉ cần gọi getComparator(categoryName)
 * mà không cần biết ElectronicsComparator hay FashionComparator tồn tại.
 *
 * Tự động mở rộng (Open/Closed):
 *  - Thêm ngành hàng mới → tạo class mới extends ProductComparatorTemplate + @Component
 *  - Factory này KHÔNG cần sửa — Spring tự inject bean mới vào danh sách comparators
 *  - Không có if-else, không có switch-case
 */
@Component
public class ComparatorFactory {

    /**
     * FACTORY METHOD PATTERN — Registry tự xây dựng từ tất cả bean ProductComparatorTemplate.
     * Spring inject danh sách → map theo supportedCategory() → O(1) lookup.
     */
    private final Map<String, ProductComparatorTemplate> registry;
    private final ProductComparatorTemplate               defaultComparator;

    // Spring inject TẤT CẢ @Component implements ProductComparatorTemplate
    public ComparatorFactory(List<ProductComparatorTemplate> comparators) {
        this.registry = comparators.stream()
                .filter(c -> !"Default".equals(c.supportedCategory()))
                .collect(Collectors.toMap(
                        ProductComparatorTemplate::supportedCategory,
                        Function.identity()
                ));

        // Tìm DefaultComparator trong danh sách để dùng làm fallback
        this.defaultComparator = comparators.stream()
                .filter(c -> "Default".equals(c.supportedCategory()))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("DefaultComparator bean not found"));
    }

    /**
     * FACTORY METHOD PATTERN — Factory Method chính
     *
     * Tra cứu theo tên ngành hàng gốc (root category).
     * Nếu không khớp → trả về DefaultComparator (so sánh mọi key chung).
     *
     * @param categoryName tên root category (VD: "Điện tử", "Thời trang")
     * @return Comparator phù hợp với ngành hàng
     */
    public ProductComparatorTemplate getComparator(String categoryName) {
        // FACTORY METHOD PATTERN — không if-else, lookup từ registry
        return registry.getOrDefault(categoryName, defaultComparator);
    }
}
