package comparator;

import dto.ComparisonResultDto;
import entity.Product;
import service.ProductService;

import java.util.*;

/**
 * TEMPLATE METHOD PATTERN — Abstract Class
 *
 * Định nghĩa "bộ khung" (skeleton) của thuật toán so sánh sản phẩm.
 * Thứ tự các bước là cố định (method compare() là final),
 * nhưng bước findRelevantKeys() được để abstract cho subclass tự quyết định
 * dựa vào nghiệp vụ riêng của từng ngành hàng.
 *
 * Thuật toán:
 *  1. fetchProducts()         — lấy 2 Product từ DB          [implemented here]
 *  2. toComparableMap()       — chuyển Product → Map fields   [implemented here]
 *  3. findRelevantKeys()      — chọn key nào để so sánh       [abstract — subclass]
 *  4. calculateScore()        — đếm điểm tương đồng           [implemented here]
 *  5. buildComparisonMatrix() — tạo ma trận kết quả            [implemented here]
 */
public abstract class ProductComparatorTemplate {

    protected final ProductService productService;

    protected ProductComparatorTemplate(ProductService productService) {
        this.productService = productService;
    }

    // =========================================================
    // TEMPLATE METHOD — final, không cho phép subclass override
    // =========================================================

    public final ComparisonResultDto compare(Long id1, Long id2) {
        // Bước 1: Lấy 2 sản phẩm
        Product[] products = fetchProducts(id1, id2);

        // Bước 2: Chuyển Product entity → Map để so sánh
        Map<String, Object> map1 = toComparableMap(products[0]);
        Map<String, Object> map2 = toComparableMap(products[1]);

        // Bước 3: Chọn keys phù hợp với ngành hàng [ABSTRACT]
        List<String> keys = findRelevantKeys(map1, map2);

        // Bước 4: Tính điểm tương đồng
        int score = calculateScore(keys, map1, map2);

        // Bước 5: Xây dựng ma trận kết quả
        return buildComparisonMatrix(products[0], products[1], keys, score, map1, map2);
    }

    // =========================================================
    // Bước 1 — lấy 2 sản phẩm từ DB
    // =========================================================

    protected Product[] fetchProducts(Long id1, Long id2) {
        Product p1 = productService.getById(id1);
        Product p2 = productService.getById(id2);
        if (p1 == null) throw new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id1);
        if (p2 == null) throw new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id2);
        return new Product[]{p1, p2};
    }

    // =========================================================
    // Bước 2 — chuyển Product entity → Map có thể so sánh
    // =========================================================

    /**
     * Ánh xạ các field của Product thành Map key-value để subclass có thể
     * lọc và so sánh. Đây là nguồn dữ liệu thay cho JSONB attributes cũ.
     */
    protected Map<String, Object> toComparableMap(Product p) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("price",       p.getPrice());
        map.put("category",    p.getCategory()    != null ? p.getCategory().getName()         : null);
        map.put("brand",       p.getBrand()       != null ? p.getBrand().getName()            : null);
        map.put("origin",      p.getBrand()       != null ? p.getBrand().getOriginCountry()   : null);
        map.put("description", p.getDescription());
        return map;
    }

    // =========================================================
    // Bước 3 — ABSTRACT: subclass định nghĩa keys nào quan trọng
    // =========================================================

    /**
     * TEMPLATE METHOD PATTERN — Abstract Step (Hook)
     *
     * Subclass override để quyết định so sánh theo key nào.
     * VD: ElectronicsComparator → {"price", "brand", "origin"}
     *     FashionComparator     → {"price", "category"}
     */
    protected abstract List<String> findRelevantKeys(Map<String, Object> map1,
                                                      Map<String, Object> map2);

    /** Tên ngành hàng — dùng bởi ComparatorFactory để đăng ký. */
    public abstract String supportedCategory();

    // =========================================================
    // Bước 4 — đếm số key có giá trị giống nhau
    // =========================================================

    protected int calculateScore(List<String> keys,
                                  Map<String, Object> map1,
                                  Map<String, Object> map2) {
        return (int) keys.stream()
                .filter(k -> Objects.equals(
                        String.valueOf(map1.getOrDefault(k, "")),
                        String.valueOf(map2.getOrDefault(k, ""))
                ))
                .count();
    }

    // =========================================================
    // Bước 5 — xây ma trận so sánh
    // =========================================================

    protected ComparisonResultDto buildComparisonMatrix(Product p1, Product p2,
                                                         List<String> keys, int matchCount,
                                                         Map<String, Object> map1,
                                                         Map<String, Object> map2) {
        Map<String, Object[]> matrix = new LinkedHashMap<>();
        for (String key : keys) {
            matrix.put(key, new Object[]{
                    map1.getOrDefault(key, "—"),
                    map2.getOrDefault(key, "—")
            });
        }

        ComparisonResultDto result = new ComparisonResultDto();
        result.setProductId1(p1.getId());
        result.setProductId2(p2.getId());
        result.setProductName1(p1.getName());
        result.setProductName2(p2.getName());
        result.setCategory(supportedCategory());
        result.setComparedKeys(keys);
        result.setMatrix(matrix);
        result.setMatchCount(matchCount);
        result.setDiffCount(keys.size() - matchCount);
        return result;
    }
}
