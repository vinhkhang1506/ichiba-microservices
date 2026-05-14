package com.ichiba.gateway.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Fallback endpoints for circuit breaker scenarios.
 */
@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @GetMapping("/identity")
    public Mono<ResponseEntity<Map<String, Object>>> identityFallback() {
        return fallback("Identity Service");
    }

    @GetMapping("/products")
    public Mono<ResponseEntity<Map<String, Object>>> productFallback() {
        return fallback("Product Service");
    }

    @GetMapping("/orders")
    public Mono<ResponseEntity<Map<String, Object>>> orderFallback() {
        return fallback("Order Service");
    }

    @GetMapping("/payments")
    public Mono<ResponseEntity<Map<String, Object>>> paymentFallback() {
        return fallback("Payment Service");
    }

    private Mono<ResponseEntity<Map<String, Object>>> fallback(String service) {
        return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
            "status", 503,
            "error", "Service Unavailable",
            "message", service + " is temporarily unavailable. Please try again later.",
            "timestamp", LocalDateTime.now().toString()
        )));
    }
}
