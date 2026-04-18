package dto;

public class ProductResponseDto {

    private Long   id;
    private String name;
    private String description;
    private Double price;
    private String categoryName;
    private String brandName;

    public Long   getId()                  { return id; }
    public void   setId(Long id)           { this.id = id; }

    public String getName()                { return name; }
    public void   setName(String name)     { this.name = name; }

    public String getDescription()         { return description; }
    public void   setDescription(String d) { this.description = d; }

    public Double getPrice()               { return price; }
    public void   setPrice(Double price)   { this.price = price; }

    public String getCategoryName()        { return categoryName; }
    public void   setCategoryName(String c){ this.categoryName = c; }

    public String getBrandName()           { return brandName; }
    public void   setBrandName(String b)   { this.brandName = b; }
}
