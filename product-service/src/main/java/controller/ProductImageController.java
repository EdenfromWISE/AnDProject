package controller;

import entity.ProductImage;
import repository.ProductImageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products/{productId}/images")
@CrossOrigin(origins = "*")
public class ProductImageController {

    @Autowired
    private ProductImageRepository imageRepository;

    @GetMapping
    public List<ProductImage> getByProduct(@PathVariable Long productId) {
        return imageRepository.findByProduct_Id(productId);
    }
}
