package validation;

import dto.FeedbackSubmitDto;
import exception.ValidationException;
import org.springframework.stereotype.Component;

/**
 * Handler 2: Kiểm tra số lượng attribute ratings không vượt quá giới hạn.
 * Ngăn chặn spam / abuse với quá nhiều chiều đánh giá cùng lúc.
 */
@Component
public class AttributeCountHandler extends FeedbackValidationHandler {

    private static final int MAX_ATTRIBUTES = 10;

    @Override
    protected void doValidate(FeedbackSubmitDto dto) {
        if (dto.getAttributeRatings() != null && dto.getAttributeRatings().size() > MAX_ATTRIBUTES) {
            throw new ValidationException(
                "Không được đánh giá quá " + MAX_ATTRIBUTES + " thuộc tính cùng lúc. " +
                "Hiện tại: " + dto.getAttributeRatings().size()
            );
        }
    }
}
