package strategy;

import org.springframework.stereotype.Component;
import java.util.Map;

/**
 * STRATEGY PATTERN — Concrete Strategy: Thời trang
 *
 * Quy tắc nghiệp vụ ngành Thời trang:
 *  - BẮTBUỘC: "Size" phải tồn tại và không rỗng
 *    (quần áo không có size → không thể xử lý đơn hàng)
 *
 * @Component: Spring tự phát hiện và đưa vào danh sách validators trong Facade.
 */
@Component
public class FashionValidator implements CategoryValidator {

    @Override
    public String getCategoryName() {
        return "Thời trang";
    }

    @Override
    public void validate(Map<String, Object> attributes) {
        if (attributes == null || !attributes.containsKey("Size")) {
            throw new IllegalArgumentException(
                "[Thời trang] Thiếu thuộc tính bắt buộc: 'Size' — " +
                "Mọi sản phẩm thời trang phải có kích cỡ. VD: \"S\", \"M\", \"L\", \"XL\""
            );
        }
        Object value = attributes.get("Size");
        if (value == null || value.toString().isBlank()) {
            throw new IllegalArgumentException(
                "[Thời trang] Giá trị 'Size' không được để trống."
            );
        }
    }
}