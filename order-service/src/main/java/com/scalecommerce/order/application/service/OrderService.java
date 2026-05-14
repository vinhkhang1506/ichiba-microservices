package com.scalecommerce.order.application.service;

import com.scalecommerce.order.application.client.ProductClient;
import com.scalecommerce.order.domain.model.Order;
import com.scalecommerce.order.domain.model.OrderItem;
import com.scalecommerce.order.domain.model.OrderStatus;
import com.scalecommerce.order.domain.repository.OrderRepository;
import com.scalecommerce.order.infrastructure.kafka.OrderEventProducer;
import com.scalecommerce.order.infrastructure.kafka.OrderEvents;
import com.scalecommerce.order.presentation.dto.OrderDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final OrderEventProducer orderEventProducer;

    /**
     * Creates a new order:
     * 1. Validates product availability via Product Service (Feign + Circuit Breaker)
     * 2. Reserves stock for each product
     * 3. Persists the order with PENDING status
     * 4. Publishes "order.created" event to Kafka for Payment Service
     */
    public OrderDTO.Response createOrder(String userId, OrderDTO.CreateRequest request) {
        log.info("Creating order for user: {} with {} items", userId, request.getItems().size());

        // Step 1: Validate products and build order items
        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderDTO.OrderItemRequest itemRequest : request.getItems()) {
            // Fetch product details from Product Service via Feign
            ProductClient.ProductResponse product = productClient.getProduct(itemRequest.getProductId());

            if (product == null) {
                throw new OrderProcessingException(
                    "Product not found or service unavailable: " + itemRequest.getProductId());
            }

            if (!product.getActive()) {
                throw new OrderProcessingException("Product is inactive: " + product.getName());
            }

            if (product.getStockQuantity() < itemRequest.getQuantity()) {
                throw new OrderProcessingException(
                    String.format("Insufficient stock for product '%s'. Available: %d, Requested: %d",
                        product.getName(), product.getStockQuantity(), itemRequest.getQuantity()));
            }

            OrderItem item = OrderItem.builder()
                .productId(product.getId())
                .productName(product.getName())
                .quantity(itemRequest.getQuantity())
                .unitPrice(product.getPrice())
                .build();
            item.calculateSubtotal();
            orderItems.add(item);
        }

        // Step 2: Build order entity
        Order order = Order.builder()
            .userId(userId)
            .shippingAddress(request.getShippingAddress())
            .customerEmail(request.getCustomerEmail())
            .status(OrderStatus.PENDING)
            .build();

        for (OrderItem item : orderItems) {
            order.addItem(item);
        }
        order.calculateTotalAmount();

        // Step 3: Reserve stock for each item
        for (OrderDTO.OrderItemRequest itemRequest : request.getItems()) {
            ProductClient.ProductResponse result = productClient.decreaseStock(
                itemRequest.getProductId(), itemRequest.getQuantity());

            if (result == null) {
                throw new OrderProcessingException(
                    "Failed to reserve stock for product: " + itemRequest.getProductId());
            }
        }

        // Step 4: Persist order
        Order savedOrder = orderRepository.save(order);
        log.info("Order created successfully: {}", savedOrder.getId());

        // Step 5: Publish order.created event to Kafka
        OrderEvents.OrderCreatedEvent event = OrderEvents.OrderCreatedEvent.builder()
            .orderId(savedOrder.getId())
            .userId(savedOrder.getUserId())
            .totalAmount(savedOrder.getTotalAmount())
            .customerEmail(savedOrder.getCustomerEmail())
            .shippingAddress(savedOrder.getShippingAddress())
            .items(savedOrder.getItems().stream()
                .map(item -> OrderEvents.OrderItemEvent.builder()
                    .productId(item.getProductId())
                    .productName(item.getProductName())
                    .quantity(item.getQuantity())
                    .unitPrice(item.getUnitPrice())
                    .subtotal(item.getSubtotal())
                    .build())
                .toList())
            .timestamp(LocalDateTime.now().toString())
            .build();

        orderEventProducer.publishOrderCreatedEvent(event);

        return mapToResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public OrderDTO.Response getOrderById(String orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new OrderNotFoundException("Order not found: " + orderId));
        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public Page<OrderDTO.Response> getOrdersByUserId(String userId, Pageable pageable) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
            .map(this::mapToResponse);
    }

    public OrderDTO.Response cancelOrder(String orderId, String userId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new OrderNotFoundException("Order not found: " + orderId));

        if (!order.getUserId().equals(userId)) {
            throw new OrderProcessingException("Unauthorized: You can only cancel your own orders");
        }

        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new OrderProcessingException(
                "Cannot cancel order in status: " + order.getStatus());
        }

        String previousStatus = order.getStatus().name();
        order.setStatus(OrderStatus.CANCELLED);
        Order updated = orderRepository.save(order);

        // Publish status update event
        OrderEvents.OrderStatusUpdatedEvent statusEvent = OrderEvents.OrderStatusUpdatedEvent.builder()
            .orderId(order.getId())
            .userId(order.getUserId())
            .previousStatus(previousStatus)
            .newStatus(OrderStatus.CANCELLED.name())
            .customerEmail(order.getCustomerEmail())
            .timestamp(LocalDateTime.now().toString())
            .build();

        orderEventProducer.publishOrderStatusUpdatedEvent(statusEvent);

        log.info("Order {} cancelled by user {}", orderId, userId);
        return mapToResponse(updated);
    }

    private OrderDTO.Response mapToResponse(Order order) {
        List<OrderDTO.OrderItemResponse> itemResponses = order.getItems().stream()
            .map(item -> OrderDTO.OrderItemResponse.builder()
                .id(item.getId())
                .productId(item.getProductId())
                .productName(item.getProductName())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .subtotal(item.getSubtotal())
                .build())
            .toList();

        return OrderDTO.Response.builder()
            .id(order.getId())
            .userId(order.getUserId())
            .items(itemResponses)
            .totalAmount(order.getTotalAmount())
            .status(order.getStatus().name())
            .shippingAddress(order.getShippingAddress())
            .customerEmail(order.getCustomerEmail())
            .paymentId(order.getPaymentId())
            .createdAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null)
            .updatedAt(order.getUpdatedAt() != null ? order.getUpdatedAt().toString() : null)
            .build();
    }

    // Custom exceptions
    public static class OrderNotFoundException extends RuntimeException {
        public OrderNotFoundException(String message) { super(message); }
    }

    public static class OrderProcessingException extends RuntimeException {
        public OrderProcessingException(String message) { super(message); }
    }
}
