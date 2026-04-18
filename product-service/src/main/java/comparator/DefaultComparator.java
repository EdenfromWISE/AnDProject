package comparator;

import service.ProductService;
import org.springframework.stereotype.Component;

import java.util.*;

/**
 * TEMPLATE METHOD PATTERN — Concrete Class: Fallback (mọi ngành hàng khác)
 * FACTORY METHOD PATTERN  — Được ComparatorFactory trả về khi không khớp ngành nào
 *
 * Chiến lược: lấy giao của TẤT CẢ keys tồn tại ở cả 2 sản phẩm,
 * không lọc theo ngành hàng nào cụ thể.
 */
@Component
public class DefaultComparator extends ProductComparatorTemplate {

    public DefaultComparator(ProductService productService) {
        super(productService);
    }

    /**
     * TEMPLATE METHOD PATTERN — Override abstract step
     * So sánh mọi key có mặt ở cả 2 sản phẩm (không phân biệt ngành).
     */
    @Override
    protected List<String> findRelevantKeys(Map<String, Object> map1,
                                             Map<String, Object> map2) {
        Set<String> inBoth = new HashSet<>(map1.keySet());
        inBoth.retainAll(map2.keySet());   // Giao của 2 tập keys — so sánh tất cả
        return new ArrayList<>(inBoth);
    }

    @Override
    public String supportedCategory() {
        return "Default";
    }
}
