package com.scalecommerce.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayRouteConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            // Product Service Routes
            .route("product-service", r -> r
                .path("/api/products/**")
                .filters(f -> f
                    .circuitBreaker(config -> config
                        .setName("productServiceCB")
                        .setFallbackUri("forward:/fallback/products"))
                    .retry(retryConfig -> retryConfig
                        .setRetries(3)
                        .setStatuses(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR))
                )
                .uri("lb://product-service"))

            // Order Service Routes
            .route("order-service", r -> r
                .path("/api/orders/**")
                .filters(f -> f
                    .circuitBreaker(config -> config
                        .setName("orderServiceCB")
                        .setFallbackUri("forward:/fallback/orders"))
                )
                .uri("lb://order-service"))

            // Payment Service Routes
            .route("payment-service", r -> r
                .path("/api/payments/**")
                .filters(f -> f
                    .circuitBreaker(config -> config
                        .setName("paymentServiceCB")
                        .setFallbackUri("forward:/fallback/payments"))
                )
                .uri("lb://payment-service"))

            // Auth Routes (no circuit breaker needed)
            .route("auth-service", r -> r
                .path("/api/auth/**")
                .uri("lb://api-gateway"))

            .build();
    }
}
