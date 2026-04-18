package entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import java.util.ArrayList;
import java.util.List;

/**
 * Entity: tbl_category
 * Self-referencing — hỗ trợ cây danh mục đa cấp không giới hạn độ sâu.
 */
@Entity
@Table(name = "tbl_category")
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(unique = true)
    private String slug;

    /**
     * Danh mục cha (null nếu là root).
     * @JsonIgnore ngắt vòng lặp tuần hoàn khi serialize JSON.
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Category parent;

    /**
     * Expose parent ID cho frontend traverse cây.
     * Tên không bắt đầu bằng "get" để Spring Data JPA không nhầm là property.
     */
    @JsonProperty("parentId")
    public Long resolveParentId() {
        return parent != null ? parent.getId() : null;
    }

    /**
     * Danh sách danh mục con.
     * @JsonIgnore: children được lấy qua endpoint riêng /api/categories/{id}/children.
     */
    @JsonIgnore
    @OneToMany(mappedBy = "parent", fetch = FetchType.LAZY)
    private List<Category> children = new ArrayList<>();
}
