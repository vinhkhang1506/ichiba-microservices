package com.scalecommerce.order.application.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.math.BigDecimal;

@FeignClient(name = "product-service", fallback = ProductClient.ProductClientFallback.class)
public interface ProductClient {

    @GetMapping("/api/products/{id}")
    @CircuitBreaker(name = "productService", fallbackMethod = "getProductFallback")
    ProductResponse getProduct(@PathVariable("id") String productId);

    @PutMapping("/api/products/{id}/stock/decrease")
    @CircuitBreaker(name = "productService", fallbackMethod = "decreaseStockFallback")
    ProductResponse decreaseStock(@PathVariable("id") String productId, @RequestParam("quantity") int quantity);

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    class ProductResponse {
        private String id;
        private String name;
        private String description;
        private BigDecimal price;
        private Integer stockQuantity;
        private String category;
        private Boolean active;
    }

    // Fallback implementation
    class ProductClientFallback implements ProductClient {
        private static final Logger log = LoggerFactory.getLogger(ProductClientFallback.class);

        @Override
        public ProductResponse getProduct(String productId) {
            log.warn("Fallback: Product service unavailable for product: {}", productId);
            return null;
        }

        @Override
        public ProductResponse decreaseStock(String productId, int quantity) {
            log.warn("Fallback: Cannot decrease stock — product service unavailable for product: {}", productId);
            return null;
        }
    }
}
