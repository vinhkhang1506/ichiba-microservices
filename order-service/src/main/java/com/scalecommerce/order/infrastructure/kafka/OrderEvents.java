package com.scalecommerce.order.infrastructure.kafka;

import lombok.*;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Shared Kafka event objects for inter-service communication.
 */
public class OrderEvents {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderCreatedEvent implements Serializable {
        private String orderId;
        private String userId;
        private BigDecimal totalAmount;
        private String customerEmail;
        private String shippingAddress;
        private List<OrderItemEvent> items;
        private String timestamp;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemEvent implements Serializable {
        private String productId;
        private String productName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PaymentCompletedEvent implements Serializable {
        private String paymentId;
        private String orderId;
        private String userId;
        private BigDecimal amount;
        private String status; // SUCCESS, FAILED
        private String customerEmail;
        private String timestamp;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderStatusUpdatedEvent implements Serializable {
        private String orderId;
        private String userId;
        private String previousStatus;
        private String newStatus;
        private String customerEmail;
        private String timestamp;
    }
}
