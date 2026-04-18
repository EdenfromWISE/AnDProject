package validation;

import dto.FeedbackSubmitDto;
import exception.ValidationException;
import repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Handler 3: Kiểm tra người dùng chưa đánh giá sản phẩm này.
 * Mỗi username chỉ được submit 1 feedback cho mỗi productId.
 */
@Component
public class DuplicateSubmitHandler extends FeedbackValidationHandler {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Override
    protected void doValidate(FeedbackSubmitDto dto) {
        if (dto.getUsername() == null || dto.getUsername().isBlank()) {
            return; // anonymous feedback — bỏ qua kiểm tra trùng
        }

        boolean exists = feedbackRepository
            .findByProduct_Id(dto.getProductId())
            .stream()
            .anyMatch(f -> {
                // user có thể null (anonymous), cần null-safe check
                if (f.getUser() == null) return false;
                return dto.getUsername().equalsIgnoreCase(f.getUser().getUsername());
            });

        if (exists) {
            throw new ValidationException(
                "Người dùng '" + dto.getUsername() + "' đã đánh giá sản phẩm này rồi."
            );
        }
    }
}
