package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RankingResultDto {
    private String category;
    private List<ProductRankingDto> rankings;
    private List<String> scoringDimensions; // các chiều được dùng để tính điểm
}
