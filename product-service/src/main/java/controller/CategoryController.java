package controller;

import entity.Category;
import service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * REST Controller — /api/categories
 *
 * Phục vụ Cascading Dropdown trên Frontend:
 *   GET /api/categories/roots          → Danh mục cấp 1 (L1)
 *   GET /api/categories/{id}/children  → Danh mục con của id (L2, L3)
 *   GET /api/categories               → Toàn bộ danh mục (tiện cho admin)
 *
 * Category entity đã @JsonIgnore trên parent/children nên response
 * chỉ chứa {id, name} — gọn gàng cho dropdown.
 */
@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    /** Lấy tất cả danh mục */
    @GetMapping
    public List<Category> getAll() {
        return categoryService.getAll();
    }

    /**
     * Lấy danh mục gốc (parent_id IS NULL).
     * Frontend gọi khi load trang để populate dropdown cấp 1.
     */
    @GetMapping("/roots")
    public List<Category> getRoots() {
        return categoryService.getRoots();
    }

    /**
     * Lấy danh mục con của một danh mục cụ thể.
     * Frontend gọi khi user chọn L1 → load L2; chọn L2 → load L3.
     * Nếu trả về list rỗng → đây là leaf category → hiển thị dynamic form.
     */
    @GetMapping("/{id}/children")
    public List<Category> getChildren(@PathVariable Long id) {
        return categoryService.getChildren(id);
    }
}