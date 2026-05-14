package com.scalecommerce.order.presentation.controller;

import com.scalecommerce.order.application.service.OrderService;
import com.scalecommerce.order.presentation.dto.OrderDTO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Slf4j
public class OrderController {

    private final OrderService orderService;

    /**
     * Create a new order. User ID is extracted from JWT via the Gateway's X-User-Id header.
     */
    @PostMapping
    public ResponseEntity<OrderDTO.Response> createOrder(
            @RequestHeader(value = "X-User-Id", defaultValue = "anonymous") String userId,
            @Valid @RequestBody OrderDTO.CreateRequest request) {

        log.info("Received order creation request from user: {}", userId);
        OrderDTO.Response order = orderService.createOrder(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderDTO.Response> getOrderById(@PathVariable String orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<Page<OrderDTO.Response>> getMyOrders(
            @RequestHeader(value = "X-User-Id", defaultValue = "anonymous") String userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(orderService.getOrdersByUserId(userId, PageRequest.of(page, size)));
    }

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<OrderDTO.Response> cancelOrder(
            @PathVariable String orderId,
            @RequestHeader(value = "X-User-Id", defaultValue = "anonymous") String userId) {

        log.info("Cancel order request: {} by user: {}", orderId, userId);
        return ResponseEntity.ok(orderService.cancelOrder(orderId, userId));
    }
}
