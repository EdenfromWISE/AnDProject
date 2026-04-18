package validation;

import dto.FeedbackSubmitDto;

/**
 * Chain of Responsibility — Abstract Handler
 *
 * Mỗi handler kiểm tra một điều kiện cụ thể.
 * Nếu pass → chuyển sang handler tiếp theo trong chain.
 * Nếu fail → ném ValidationException với thông báo cụ thể.
 */
public abstract class FeedbackValidationHandler {

    protected FeedbackValidationHandler next;

    public FeedbackValidationHandler setNext(FeedbackValidationHandler next) {
        this.next = next;
        return next; // cho phép chain: a.setNext(b).setNext(c)
    }

    /**
     * Thực thi validation. Mỗi subclass override doValidate(),
     * sau đó gọi passToNext() nếu valid.
     */
    public final void validate(FeedbackSubmitDto dto) {
        doValidate(dto);
        passToNext(dto);
    }

    protected abstract void doValidate(FeedbackSubmitDto dto);

    protected void passToNext(FeedbackSubmitDto dto) {
        if (next != null) {
            next.validate(dto);
        }
    }
}
