package com.andprj.AnDPrj;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

/**
 * scanBasePackages phải liệt kê ĐẦY ĐỦ các package chứa Spring bean:
 *  - entity      : @Entity classes
 *  - repository  : @Repository interfaces
 *  - service     : @Service classes
 *  - facade      : @Service (Facade)
 *  - controller  : @RestController classes
 *  - decorator   : không có Spring bean nhưng cần scan IProduct
 *  - strategy    : @Component validators (ElectronicsValidator, FashionValidator, ...)
 *
 * Package `builder` và `dto` không có Spring bean nên không cần scan.
 */
@SpringBootApplication(scanBasePackages = {
        "entity", "repository", "service", "facade", "controller",
        "decorator", "strategy", "client", "factory",
        "comparator", "config", "exception",
        // Module A: Phân tích phản hồi đa chiều
        "validation", "event", "observer", "stats",
        // Module B: So sánh & xếp hạng theo phản hồi
        "composite", "ranking"
})
@EntityScan("entity")
@EnableJpaRepositories("repository")
public class ProductServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(ProductServiceApplication.class, args);
    }
}