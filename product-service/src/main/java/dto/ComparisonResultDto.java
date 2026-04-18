package dto;

import java.util.List;
import java.util.Map;

/**
 * DTO — Kết quả so sánh 2 sản phẩm.
 *
 * matrix: Map<key, Object[2]> — mỗi key ánh xạ tới [giá trị sản phẩm 1, giá trị sản phẩm 2].
 * matchCount: số key có giá trị giống nhau (điểm tương đồng).
 */
public class ComparisonResultDto {

    private Long         productId1;
    private Long         productId2;
    private String       productName1;
    private String       productName2;
    private String       category;
    private List<String> comparedKeys;

    /** key → [value_product1, value_product2] */
    private Map<String, Object[]> matrix;

    private int matchCount;
    private int diffCount;

    public ComparisonResultDto() {}

    // --- Getters & Setters ---
    public Long         getProductId1()   { return productId1;   }
    public void         setProductId1(Long v)   { productId1 = v;   }
    public Long         getProductId2()   { return productId2;   }
    public void         setProductId2(Long v)   { productId2 = v;   }
    public String       getProductName1() { return productName1; }
    public void         setProductName1(String v) { productName1 = v; }
    public String       getProductName2() { return productName2; }
    public void         setProductName2(String v) { productName2 = v; }
    public String       getCategory()     { return category;     }
    public void         setCategory(String v)     { category = v;     }
    public List<String> getComparedKeys() { return comparedKeys; }
    public void         setComparedKeys(List<String> v) { comparedKeys = v; }
    public Map<String, Object[]> getMatrix() { return matrix; }
    public void         setMatrix(Map<String, Object[]> v) { matrix = v; }
    public int          getMatchCount()   { return matchCount;   }
    public void         setMatchCount(int v)      { matchCount = v;   }
    public int          getDiffCount()    { return diffCount;    }
    public void         setDiffCount(int v)       { diffCount = v;    }
}
