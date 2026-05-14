package com.ichiba.product.application.service;

import com.ichiba.product.domain.model.Product;
import com.ichiba.product.domain.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

/**
 * Product service with Redis caching for read-heavy operations.
 * Cache is invalidated on writes to maintain consistency.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository repo;

    @Cacheable(value = "products", key = "#id")
    @Transactional(readOnly = true)
    public Product getById(String id) {
        log.info("[CACHE MISS] Fetching product from DB: {}", id);
        return repo.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product not found: " + id));
    }

    @Transactional(readOnly = true)
    public Page<Product> getAll(Pageable pageable) {
        return repo.findByActiveTrue(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Product> getByCategory(String category, Pageable pageable) {
        return repo.findByCategoryAndActiveTrue(category, pageable);
    }

    @Transactional(readOnly = true)
    public Page<Product> getFeatured(Pageable pageable) {
        return repo.findByFeaturedTrueAndActiveTrue(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Product> search(String query, Pageable pageable) {
        return repo.search(query, pageable);
    }

    @Transactional(readOnly = true)
    public List<Product> getByIds(List<String> ids) {
        return repo.findByIdIn(ids);
    }

    @CachePut(value = "products", key = "#result.id")
    public Product create(Product product) {
        log.info("Creating product: {}", product.getName());
        return repo.save(product);
    }

    @CachePut(value = "products", key = "#id")
    public Product update(String id, Product updates) {
        Product product = getById(id);
        if (updates.getName() != null) product.setName(updates.getName());
        if (updates.getDescription() != null) product.setDescription(updates.getDescription());
        if (updates.getPrice() != null) product.setPrice(updates.getPrice());
        if (updates.getStock() != null) product.setStock(updates.getStock());
        if (updates.getCategory() != null) product.setCategory(updates.getCategory());
        if (updates.getBrand() != null) product.setBrand(updates.getBrand());
        if (updates.getThumbnailUrl() != null) product.setThumbnailUrl(updates.getThumbnailUrl());
        if (updates.getFeatured() != null) product.setFeatured(updates.getFeatured());
        return repo.save(product);
    }

    @CacheEvict(value = "products", key = "#id")
    public void delete(String id) {
        Product product = getById(id);
        product.setActive(false);
        repo.save(product);
    }

    @CacheEvict(value = "products", key = "#id")
    public Product decreaseStock(String id, int qty) {
        Product product = getById(id);
        product.decreaseStock(qty);
        return repo.save(product);
    }

    public static class ProductNotFoundException extends RuntimeException {
        public ProductNotFoundException(String msg) { super(msg); }
    }
}
