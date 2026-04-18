package controller;

import comparator.ProductComparatorTemplate;
import dto.ComparisonResultDto;
import entity.Category;
import entity.Product;
import factory.ComparatorFactory;
import service.CategoryService;
import service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * MODULE 3 — So sánh sản phẩm
 * REST endpoint: GET /api/compare?id1={}&id2={}
 *
 * Luồng tích hợp cả FACTORY METHOD + TEMPLATE METHOD:
 *  1. Lấy category root của sản phẩm 1
 *  2. FACTORY METHOD  → getComparator(categoryName) → đúng Comparator
 *  3. TEMPLATE METHOD → comparator.compare(id1, id2) → thực thi thuật toán
 */
@RestController
@RequestMapping("/api/compare")
@CrossOrigin(origins = "*")
public class ComparisonController {

    @Autowired private ComparatorFactory comparatorFactory;
    @Autowired private ProductService    productService;
    @Autowired private CategoryService   categoryService;

    /**
     * So sánh 2 sản phẩm cùng ngành hàng.
     *
     * GET /api/compare?id1=1&id2=2
     *
     * Response mẫu:
     * {
     *   "productId1": 1, "productName1": "iPhone 15 Pro",
     *   "productId2": 2, "productName2": "Samsung S24",
     *   "category": "Điện tử",
     *   "comparedKeys": ["RAM", "Storage", "Bao_hanh"],
     *   "matrix": {
     *     "RAM":      ["8GB",      "12GB"],
     *     "Storage":  ["256GB",    "256GB"],
     *     "Bao_hanh": ["12 tháng", "12 tháng"]
     *   },
     *   "matchCount": 2,
     *   "diffCount":  1
     * }
     */
    @GetMapping
    public ResponseEntity<?> compare(@RequestParam Long id1,
                                     @RequestParam Long id2) {
        try {
            // Lấy category root để Factory chọn đúng Comparator
            String rootCategory = resolveRootCategory(id1);

            // FACTORY METHOD PATTERN — tạo đúng Comparator theo ngành hàng
            ProductComparatorTemplate comparator = comparatorFactory.getComparator(rootCategory);

            // TEMPLATE METHOD PATTERN — chạy thuật toán so sánh
            ComparisonResultDto result = comparator.compare(id1, id2);

            return ResponseEntity.ok(result);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // -----------------------------------------------------------------------
    // Helper: đi lên cây danh mục để tìm root category name
    // -----------------------------------------------------------------------

    private String resolveRootCategory(Long productId) {
        Product product = productService.getById(productId);
        if (product == null)
            throw new IllegalArgumentException("Không tìm thấy sản phẩm ID: " + productId);

        Category cat = product.getCategory();
        if (cat == null) return "Default";

        // Đi ngược lên gốc cây danh mục
        while (cat.getParent() != null) {
            cat = categoryService.getById(cat.getParent().getId());
        }
        return cat.getName();   // VD: "Điện tử", "Thời trang"
    }
}
