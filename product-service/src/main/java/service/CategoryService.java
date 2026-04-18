package service;

import entity.Category;
import repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository repository;

    @Transactional(readOnly = true)
    public List<Category> getRoots() {
        return repository.findByParentIsNull();
    }

    @Transactional(readOnly = true)
    public List<Category> getChildren(Long parentId) {
        return repository.findByParentId(parentId);
    }

    @Transactional(readOnly = true)
    public Category getById(Long id) {
        return repository.findById(id).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<Category> getAll() {
        return repository.findAll();
    }
}