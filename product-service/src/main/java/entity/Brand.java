package entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tbl_brand")
@Data
public class Brand {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String logoUrl;

    private String originCountry;
}
