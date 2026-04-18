package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

/**
 * Điểm tổng hợp của một sản phẩm sau khi xếp hạng.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductRankingDto {
    private Long   productId;
    private String productName;
    private Double totalScore;          // điểm tổng từ Composite
    private Map<String, Double> breakdown; // điểm từng thành phần
    private Integer rank;
}
