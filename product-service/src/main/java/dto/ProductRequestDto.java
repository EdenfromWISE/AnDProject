package dto;

import java.util.Map;

/**
 * DTO nhận từ Client khi tạo/cập nhật sản phẩm.
 * attributes: Map tùy chọn, chỉ dùng để Strategy validator kiểm tra
 * nghiệp vụ — KHÔNG lưu vào DB (variant/image được quản lý qua endpoint riêng).
 */
public class ProductRequestDto {

    private String name;
    private Double price;
    private String description;
    private Long   categoryId;
    private Long   brandId;

    /**
     * Metadata tùy ý phục vụ Strategy validation khi tạo sản phẩm.
     * VD: {"Bao_hanh": "12 tháng"} → ElectronicsValidator kiểm tra key này.
     */
    private Map<String, Object> attributes;

    public String getName()                        { return name; }
    public void   setName(String name)             { this.name = name; }

    public Double getPrice()                       { return price; }
    public void   setPrice(Double price)           { this.price = price; }

    public String getDescription()                 { return description; }
    public void   setDescription(String d)         { this.description = d; }

    public Long   getCategoryId()                  { return categoryId; }
    public void   setCategoryId(Long categoryId)   { this.categoryId = categoryId; }

    public Long   getBrandId()                     { return brandId; }
    public void   setBrandId(Long brandId)         { this.brandId = brandId; }

    public Map<String, Object> getAttributes()                      { return attributes; }
    public void                setAttributes(Map<String, Object> a) { this.attributes = a; }
}
