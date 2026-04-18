package facade;

import builder.ProductBuilder;
import dto.ProductRequestDto;
import dto.ProductResponseDto;
import entity.Brand;
import entity.Category;
import entity.Product;
import repository.BrandRepository;
import service.CategoryService;
import service.ProductService;
import strategy.CategoryValidator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * FACADE PATTERN
 *
 * Điều phối luồng tạo/cập nhật sản phẩm. Controller chỉ gọi Facade
 * mà không cần biết bên trong dùng Strategy hay Builder.
 *
 * Luồng processProduct():
 *  1. Resolve Category, Brand từ DB
 *  2. STRATEGY  — Validate qua CategoryValidator phù hợp
 *  3. BUILDER   — Khởi tạo Product bằng ProductBuilder
 *  4. Repository — Lưu vào DB
 */
@Service
@Transactional
public class ProductManagementFacade {

    @Autowired private ProductService productService;
    @Autowired private CategoryService categoryService;
    @Autowired private BrandRepository brandRepository;

    @Autowired(required = false)
    private List<CategoryValidator> validators;

    // =========================================================
    // CORE: Tạo sản phẩm mới
    // =========================================================

    public ProductResponseDto processProduct(ProductRequestDto dto) {

        // Bước 1: Resolve Category
        if (dto.getCategoryId() == null) {
            throw new IllegalArgumentException("Vui lòng chọn danh mục cho sản phẩm.");
        }
        Category category = categoryService.getById(dto.getCategoryId());
        if (category == null) {
            throw new IllegalArgumentException("Không tìm thấy danh mục ID: " + dto.getCategoryId());
        }

        // Resolve Brand (optional)
        Brand brand = null;
        if (dto.getBrandId() != null) {
            brand = brandRepository.findById(dto.getBrandId()).orElse(null);
        }

        // Bước 2: STRATEGY — validate nghiệp vụ theo ngành hàng
        applyValidationStrategy(category, dto.getAttributes());

        // Bước 3: BUILDER — xây dựng Product entity
        Product product = new ProductBuilder()
                .setName(dto.getName())
                .setPrice(dto.getPrice())
                .setDescription(dto.getDescription())
                .setCategory(category)
                .setBrand(brand)
                .build();

        // Bước 4: Lưu vào DB
        Product saved = productService.saveProduct(product);
        return toResponseDto(saved);
    }

    // =========================================================
    // STRATEGY: Chọn và chạy validator phù hợp
    // =========================================================

    private void applyValidationStrategy(Category category, Map<String, Object> attributes) {
        if (validators == null || validators.isEmpty()) return;
        String categoryPath = buildCategoryPath(category);
        for (CategoryValidator validator : validators) {
            if (categoryPath.contains(validator.getCategoryName())) {
                validator.validate(attributes);
                return;
            }
        }
    }

    private String buildCategoryPath(Category category) {
        StringBuilder path = new StringBuilder(category.getName());
        Category parent = category.getParent();
        while (parent != null) {
            path.insert(0, parent.getName() + " > ");
            parent = parent.getParent();
        }
        return path.toString();
    }

    // =========================================================
    // CRUD
    // =========================================================

    @Transactional(readOnly = true)
    public List<Product> listAll() {
        return productService.getAllProducts();
    }

    @Transactional(readOnly = true)
    public Product getById(Long id) {
        return productService.getById(id);
    }

    public Product updateProduct(Long id, ProductRequestDto dto) {
        Product existing = productService.getById(id);
        if (existing == null) return null;

        Category category = (dto.getCategoryId() != null)
                ? categoryService.getById(dto.getCategoryId())
                : existing.getCategory();

        Brand brand = existing.getBrand();
        if (dto.getBrandId() != null) {
            brand = brandRepository.findById(dto.getBrandId()).orElse(existing.getBrand());
        }

        if (category != null) {
            applyValidationStrategy(category, dto.getAttributes());
        }

        existing.setName(dto.getName());
        existing.setPrice(dto.getPrice());
        existing.setDescription(dto.getDescription());
        existing.setCategory(category);
        existing.setBrand(brand);
        return productService.saveProduct(existing);
    }

    public void removeProduct(Long id) {
        productService.deleteProduct(id);
    }

    // =========================================================
    // Mapping helper
    // =========================================================

    private ProductResponseDto toResponseDto(Product saved) {
        ProductResponseDto resp = new ProductResponseDto();
        resp.setId(saved.getId());
        resp.setName(saved.getName());
        resp.setDescription(saved.getDescription());
        resp.setPrice(saved.getPrice());
        resp.setCategoryName(saved.getCategory() != null ? saved.getCategory().getName() : null);
        resp.setBrandName(saved.getBrand() != null ? saved.getBrand().getName() : null);
        return resp;
    }
}
