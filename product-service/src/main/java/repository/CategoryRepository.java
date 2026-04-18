package repository;

import entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /** Lấy danh mục gốc — không có parent (dành cho dropdown cấp 1) */
    List<Category> findByParentIsNull();

    /** Lấy danh sách con trực tiếp theo parent_id (dành cho dropdown cấp 2, 3) */
    List<Category> findByParentId(Long parentId);
}