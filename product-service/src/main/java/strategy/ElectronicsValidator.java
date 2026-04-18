package strategy;

import org.springframework.stereotype.Component;
import java.util.Map;

/**
 * STRATEGY PATTERN — Concrete Strategy: Điện tử
 *
 * Quy tắc nghiệp vụ ngành Điện tử:
 *  - BẮTBUỘC: "Bao_hanh" phải tồn tại và không rỗng
 *    (sản phẩm điện tử không bảo hành → vi phạm chính sách bán hàng)
 *
 * @Component: Spring tự phát hiện và đưa vào danh sách validators trong Facade.
 */
@Component
public class ElectronicsValidator implements CategoryValidator {

    @Override
    public String getCategoryName() {
        return "Điện tử";
    }

    @Override
    public void validate(Map<String, Object> attributes) {
        if (attributes == null || !attributes.containsKey("Bao_hanh")) {
            throw new IllegalArgumentException(
                "[Điện tử] Thiếu thuộc tính bắt buộc: 'Bao_hanh' — " +
                "Mọi sản phẩm điện tử phải có thông tin bảo hành. VD: \"12 tháng\""
            );
        }
        Object value = attributes.get("Bao_hanh");
        if (value == null || value.toString().isBlank()) {
            throw new IllegalArgumentException(
                "[Điện tử] Giá trị 'Bao_hanh' không được để trống."
            );
        }
    }
}