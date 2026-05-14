package com.ichiba.order.application.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.*;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

/**
 * Feign client for Product Service with Circuit Breaker fallback.
 * Used to validate product availability and decrease stock during order creation.
 */
@FeignClient(name = "product-service", fallback = ProductClient.Fallback.class)
public interface ProductClient {

    @GetMapping("/api/products/{id}")
    @CircuitBreaker(name = "productService")
    ProductResponse getProduct(@PathVariable("id") String id);

    @PutMapping("/api/products/{id}/stock/decrease")
    @CircuitBreaker(name = "productService")
    ProductResponse decreaseStock(@PathVariable("id") String id, @RequestParam("qty") int qty);

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    class ProductResponse {
        private String id;
        private String name;
        private BigDecimal price;
        private Integer stock;
        private String thumbnailUrl;
        private Boolean active;
    }

    class Fallback implements ProductClient {
        @Override
        public ProductResponse getProduct(String id) { return null; }
        @Override
        public ProductResponse decreaseStock(String id, int qty) { return null; }
    }
}
