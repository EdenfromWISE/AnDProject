package dto;

import lombok.Data;
import java.util.Map;

/**
 * DTO cho việc submit feedback đa chiều.
 * attributeRatings: key = tên thuộc tính (ví dụ: "durability", "value_for_money"),
 *                   value = điểm 1-5
 */
@Data
public class FeedbackSubmitDto {
    private Long productId;
    private String username;
    private Integer rating;       // điểm tổng thể
    private String comment;
    private Map<String, Integer> attributeRatings; // đánh giá từng chiều
}
