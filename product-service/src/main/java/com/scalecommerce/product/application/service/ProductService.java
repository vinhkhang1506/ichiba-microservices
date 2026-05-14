package com.scalecommerce.product.application.service;

import com.scalecommerce.product.domain.model.Product;
import com.scalecommerce.product.domain.repository.ProductRepository;
import com.scalecommerce.product.presentation.dto.ProductDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    @Cacheable(value = "products", key = "#id")
    @Transactional(readOnly = true)
    public ProductDTO.Response getProductById(String id) {
        log.info("Fetching product from database: {}", id);
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));
        return mapToResponse(product);
    }

    @Transactional(readOnly = true)
    public Page<ProductDTO.Response> getAllProducts(Pageable pageable) {
        log.info("Fetching all active products, page: {}", pageable.getPageNumber());
        return productRepository.findByActiveTrue(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<ProductDTO.Response> getProductsByCategory(String category, Pageable pageable) {
        log.info("Fetching products by category: {}", category);
        return productRepository.findByCategoryAndActiveTrue(category, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<ProductDTO.Response> searchProducts(String keyword, Pageable pageable) {
        log.info("Searching products with keyword: {}", keyword);
        return productRepository.searchByName(keyword, pageable).map(this::mapToResponse);
    }

    @CachePut(value = "products", key = "#result.id")
    public ProductDTO.Response createProduct(ProductDTO.CreateRequest request) {
        log.info("Creating new product: {}", request.getName());

        Product product = Product.builder()
            .name(request.getName())
            .description(request.getDescription())
            .price(request.getPrice())
            .stockQuantity(request.getStockQuantity())
            .category(request.getCategory())
            .imageUrl(request.getImageUrl())
            .active(true)
            .build();

        Product saved = productRepository.save(product);
        log.info("Product created successfully: {}", saved.getId());
        return mapToResponse(saved);
    }

    @CachePut(value = "products", key = "#id")
    public ProductDTO.Response updateProduct(String id, ProductDTO.UpdateRequest request) {
        log.info("Updating product: {}", id);

        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));

        if (request.getName() != null) product.setName(request.getName());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getPrice() != null) product.setPrice(request.getPrice());
        if (request.getStockQuantity() != null) product.setStockQuantity(request.getStockQuantity());
        if (request.getCategory() != null) product.setCategory(request.getCategory());
        if (request.getImageUrl() != null) product.setImageUrl(request.getImageUrl());
        if (request.getActive() != null) product.setActive(request.getActive());

        Product updated = productRepository.save(product);
        log.info("Product updated successfully: {}", id);
        return mapToResponse(updated);
    }

    @CacheEvict(value = "products", key = "#id")
    public void deleteProduct(String id) {
        log.info("Deleting product: {}", id);
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));
        product.setActive(false); // Soft delete
        productRepository.save(product);
        log.info("Product soft-deleted: {}", id);
    }

    @CacheEvict(value = "products", key = "#id")
    public ProductDTO.Response decreaseStock(String id, int quantity) {
        log.info("Decreasing stock for product {}: quantity={}", id, quantity);
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));
        product.decreaseStock(quantity);
        Product updated = productRepository.save(product);
        return mapToResponse(updated);
    }

    @Transactional(readOnly = true)
    public List<ProductDTO.Response> getProductsByIds(List<String> ids) {
        return productRepository.findByIdIn(ids).stream()
            .map(this::mapToResponse)
            .toList();
    }

    private ProductDTO.Response mapToResponse(Product product) {
        return ProductDTO.Response.builder()
            .id(product.getId())
            .name(product.getName())
            .description(product.getDescription())
            .price(product.getPrice())
            .stockQuantity(product.getStockQuantity())
            .category(product.getCategory())
            .imageUrl(product.getImageUrl())
            .active(product.getActive())
            .createdAt(product.getCreatedAt() != null ? product.getCreatedAt().toString() : null)
            .updatedAt(product.getUpdatedAt() != null ? product.getUpdatedAt().toString() : null)
            .build();
    }

    // Custom exception
    public static class ProductNotFoundException extends RuntimeException {
        public ProductNotFoundException(String message) {
            super(message);
        }
    }
}
