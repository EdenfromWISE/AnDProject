package comparator;

import service.ProductService;
import org.springframework.stereotype.Component;

import java.util.*;

/**
 * TEMPLATE METHOD PATTERN — Concrete Class: Thời trang
 *
 * Tập trung vào các tiêu chí quan trọng của ngành thời trang:
 * giá và danh mục (loại sản phẩm) — xuất xứ thương hiệu ít ảnh hưởng hơn.
 */
@Component
public class FashionComparator extends ProductComparatorTemplate {

    private static final Set<String> FASHION_KEYS = Set.of(
            "price", "category", "brand"
    );

    public FashionComparator(ProductService productService) {
        super(productService);
    }

    /**
     * TEMPLATE METHOD PATTERN — Override abstract step.
     * Lọc chỉ giữ lại keys có ý nghĩa với ngành thời trang.
     */
    @Override
    protected List<String> findRelevantKeys(Map<String, Object> map1,
                                             Map<String, Object> map2) {
        Set<String> available = new HashSet<>(map1.keySet());
        available.retainAll(map2.keySet());
        available.retainAll(FASHION_KEYS);
        return new ArrayList<>(available);
    }

    @Override
    public String supportedCategory() {
        return "Thời trang";
    }
}
