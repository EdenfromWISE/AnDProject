package controller;

import entity.ProductVariant;
import repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products/{productId}/variants")
@CrossOrigin(origins = "*")
public class ProductVariantController {

    @Autowired
    private ProductVariantRepository variantRepository;

    @GetMapping
    public List<ProductVariant> getByProduct(@PathVariable Long productId) {
        return variantRepository.findByProduct_Id(productId);
    }
}
