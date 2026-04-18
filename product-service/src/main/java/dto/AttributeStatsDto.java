package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Thống kê điểm trung bình cho một thuộc tính cụ thể của sản phẩm.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttributeStatsDto {
    private String attributeName;
    private Double weightedAvg;     // trung bình có trọng số
    private Double bayesianAvg;     // trung bình Bayesian (ổn định hơn khi ít data)
    private Long   totalRatings;
}
