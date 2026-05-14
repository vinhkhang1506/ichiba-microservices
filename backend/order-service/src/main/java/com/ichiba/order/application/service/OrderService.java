package com.ichiba.order.application.service;

import com.ichiba.order.application.client.ProductClient;
import com.ichiba.order.domain.model.Order;
import com.ichiba.order.domain.model.OrderItem;
import com.ichiba.order.domain.repository.OrderRepository;
import com.ichiba.order.infrastructure.kafka.OrderEventProducer;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Order Service — orchestrates the order creation flow:
 * 1. Validate products via Feign (with Circuit Breaker)
 * 2. Reserve stock
 * 3. Persist order
 * 4. Publish "order.created" Kafka event → triggers Payment & Notification
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrderService {

    private final OrderRepository orderRepo;
    private final ProductClient productClient;
    private final OrderEventProducer eventProducer;

    public OrderResponse createOrder(String userId, CreateOrderRequest request) {
        log.info("Creating order for user: {} with {} items", userId, request.getItems().size());

        Order order = Order.builder()
            .userId(userId)
            .shippingAddress(request.getShippingAddress())
            .customerEmail(request.getCustomerEmail())
            .customerName(request.getCustomerName())
            .status(Order.OrderStatus.PENDING)
            .build();

        // Validate each item and build order
        for (ItemRequest item : request.getItems()) {
            var product = productClient.getProduct(item.getProductId());
            if (product == null || !product.getActive())
                throw new RuntimeException("Product unavailable: " + item.getProductId());
            if (product.getStock() < item.getQuantity())
                throw new RuntimeException("Insufficient stock for: " + product.getName());

            order.addItem(OrderItem.builder()
                .productId(product.getId())
                .productName(product.getName())
                .productImage(product.getThumbnailUrl())
                .quantity(item.getQuantity())
                .unitPrice(product.getPrice())
                .build());
        }

        order.calculateTotal();

        // Reserve stock
        for (ItemRequest item : request.getItems()) {
            productClient.decreaseStock(item.getProductId(), item.getQuantity());
        }

        Order saved = orderRepo.save(order);
        log.info("Order created: {}", saved.getId());

        // Publish Kafka event
        eventProducer.publishOrderCreated(saved);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public OrderResponse getById(String id) {
        return mapToResponse(orderRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Order not found: " + id)));
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> getByUser(String userId, Pageable pageable) {
        return orderRepo.findByUserIdOrderByCreatedAtDesc(userId, pageable).map(this::mapToResponse);
    }

    public OrderResponse cancel(String orderId, String userId) {
        Order order = orderRepo.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getUserId().equals(userId))
            throw new RuntimeException("Unauthorized");
        if (order.getStatus() != Order.OrderStatus.PENDING)
            throw new RuntimeException("Cannot cancel order in status: " + order.getStatus());
        order.setStatus(Order.OrderStatus.CANCELLED);
        return mapToResponse(orderRepo.save(order));
    }

    /** Called by PaymentEventConsumer when payment completes */
    public void updatePaymentStatus(String orderId, String paymentId, boolean success) {
        Order order = orderRepo.findById(orderId).orElseThrow();
        order.setPaymentId(paymentId);
        order.setStatus(success ? Order.OrderStatus.PAID : Order.OrderStatus.FAILED);
        orderRepo.save(order);
        log.info("Order {} payment status updated: {}", orderId, order.getStatus());
    }

    /** Get all orders (Admin) */
    @Transactional(readOnly = true)
    public Page<OrderResponse> getAll(Pageable pageable) {
        return orderRepo.findAll(pageable).map(this::mapToResponse);
    }

    private OrderResponse mapToResponse(Order o) {
        return OrderResponse.builder()
            .id(o.getId())
            .userId(o.getUserId())
            .items(o.getItems().stream().map(i -> ItemResponse.builder()
                .productId(i.getProductId()).productName(i.getProductName())
                .productImage(i.getProductImage()).quantity(i.getQuantity())
                .unitPrice(i.getUnitPrice()).subtotal(i.getSubtotal()).build()).toList())
            .totalAmount(o.getTotalAmount())
            .status(o.getStatus().name())
            .shippingAddress(o.getShippingAddress())
            .customerEmail(o.getCustomerEmail())
            .customerName(o.getCustomerName())
            .paymentId(o.getPaymentId())
            .createdAt(o.getCreatedAt() != null ? o.getCreatedAt().toString() : null)
            .build();
    }

    // ===== DTOs =====
    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CreateOrderRequest {
        private List<ItemRequest> items;
        private String shippingAddress;
        private String customerEmail;
        private String customerName;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ItemRequest {
        private String productId;
        private Integer quantity;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderResponse {
        private String id;
        private String userId;
        private List<ItemResponse> items;
        private BigDecimal totalAmount;
        private String status;
        private String shippingAddress;
        private String customerEmail;
        private String customerName;
        private String paymentId;
        private String createdAt;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ItemResponse {
        private String productId;
        private String productName;
        private String productImage;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;
    }
}
