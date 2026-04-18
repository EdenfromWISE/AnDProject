package comparator;

import service.ProductService;
import org.springframework.stereotype.Component;

import java.util.*;

/**
 * TEMPLATE METHOD PATTERN — Concrete Class: Điện tử
 *
 * Tập trung vào các tiêu chí quan trọng của ngành điện tử:
 * giá, thương hiệu và xuất xứ — các yếu tố quyết định lựa chọn thiết bị.
 */
@Component
public class ElectronicsComparator extends ProductComparatorTemplate {

    private static final Set<String> ELECTRONICS_KEYS = Set.of(
            "price", "brand", "origin"
    );

    public ElectronicsComparator(ProductService productService) {
        super(productService);
    }

    /**
     * TEMPLATE METHOD PATTERN — Override abstract step.
     * Lọc chỉ giữ lại keys có ý nghĩa với ngành điện tử.
     */
    @Override
    protected List<String> findRelevantKeys(Map<String, Object> map1,
                                             Map<String, Object> map2) {
        Set<String> available = new HashSet<>(map1.keySet());
        available.retainAll(map2.keySet());
        available.retainAll(ELECTRONICS_KEYS);
        return new ArrayList<>(available);
    }

    @Override
    public String supportedCategory() {
        return "Điện tử";
    }
}
