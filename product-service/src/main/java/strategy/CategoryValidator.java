package strategy;

import java.util.Map;

/**
 * STRATEGY PATTERN — Interface
 *
 * Định nghĩa "chiến lược" validation cho từng ngành hàng.
 * Mỗi danh mục sẽ có một implementation riêng được Spring quản lý
 * như một @Component. Facade inject toàn bộ danh sách và chọn đúng
 * strategy bằng getCategoryName() so với đường dẫn danh mục sản phẩm.
 *
 * Để thêm ngành hàng mới: chỉ cần tạo thêm class implements CategoryValidator
 * mà không cần sửa Facade — đây là nguyên tắc Open/Closed.
 */
public interface CategoryValidator {

    /**
     * @return Tên gốc của ngành hàng mà validator này phụ trách.
     *         VD: "Điện tử", "Thời trang".
     *         Được dùng để khớp với đường dẫn danh mục (path matching).
     */
    String getCategoryName();

    /**
     * Kiểm tra attributes của sản phẩm có hợp lệ không.
     *
     * @param attributes Map các thuộc tính động từ request JSON
     * @throws IllegalArgumentException nếu thiếu hoặc sai thuộc tính bắt buộc
     */
    void validate(Map<String, Object> attributes);
}