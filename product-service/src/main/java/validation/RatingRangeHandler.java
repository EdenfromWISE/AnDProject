package validation;

import dto.FeedbackSubmitDto;
import exception.ValidationException;
import org.springframework.stereotype.Component;

/**
 * Handler 1: Kiểm tra điểm tổng thể phải nằm trong [1, 5].
 * Cũng kiểm tra tất cả attribute ratings nếu có.
 */
@Component
public class RatingRangeHandler extends FeedbackValidationHandler {

    @Override
    protected void doValidate(FeedbackSubmitDto dto) {
        if (dto.getRating() == null || dto.getRating() < 1 || dto.getRating() > 5) {
            throw new ValidationException("Điểm tổng thể phải từ 1 đến 5, nhận được: " + dto.getRating());
        }

        if (dto.getAttributeRatings() != null) {
            dto.getAttributeRatings().forEach((attr, rating) -> {
                if (rating == null || rating < 1 || rating > 5) {
                    throw new ValidationException(
                        "Điểm thuộc tính '" + attr + "' phải từ 1 đến 5, nhận được: " + rating
                    );
                }
            });
        }
    }
}
