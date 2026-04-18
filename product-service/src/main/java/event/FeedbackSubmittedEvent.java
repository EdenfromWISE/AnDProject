package event;

import entity.Feedback;
import org.springframework.context.ApplicationEvent;
import java.util.Map;

/**
 * Observer Pattern — Event (Subject publishes)
 *
 * Được publish sau khi một feedback được lưu thành công.
 * Các Observer (EventListener) sẽ nhận event này để cập nhật cache thống kê.
 */
public class FeedbackSubmittedEvent extends ApplicationEvent {

    private final Feedback feedback;
    private final Map<String, Integer> attributeRatings;

    public FeedbackSubmittedEvent(Object source, Feedback feedback, Map<String, Integer> attributeRatings) {
        super(source);
        this.feedback = feedback;
        this.attributeRatings = attributeRatings;
    }

    public Feedback getFeedback() {
        return feedback;
    }

    public Map<String, Integer> getAttributeRatings() {
        return attributeRatings;
    }
}
