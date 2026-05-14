package com.scalecommerce.notification.infrastructure.kafka;

import com.scalecommerce.notification.application.service.NotificationService;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "order.created", groupId = "notification-service-group")
    public void handleOrderCreated(OrderCreatedEvent event) {
        log.info("Received order.created event for notification — orderId: {}", event.getOrderId());

        String itemsSummary = event.getItems() != null
            ? event.getItems().stream()
                .map(i -> i.getProductName() + " x" + i.getQuantity())
                .reduce((a, b) -> a + ", " + b)
                .orElse("N/A")
            : "N/A";

        notificationService.sendOrderConfirmation(
            event.getUserId(),
            event.getCustomerEmail(),
            event.getOrderId(),
            "Items: " + itemsSummary + " | Total: $" + event.getTotalAmount()
        );
    }

    @KafkaListener(topics = "payment.completed", groupId = "notification-service-group")
    public void handlePaymentCompleted(PaymentCompletedEvent event) {
        log.info("Received payment.completed event for notification — orderId: {}, status: {}",
            event.getOrderId(), event.getStatus());

        if ("SUCCESS".equals(event.getStatus())) {
            notificationService.sendPaymentSuccess(
                event.getUserId(),
                event.getCustomerEmail(),
                event.getOrderId(),
                event.getPaymentId()
            );
        } else {
            notificationService.sendPaymentFailed(
                event.getUserId(),
                event.getCustomerEmail(),
                event.getOrderId()
            );
        }
    }

    @KafkaListener(topics = "order.status.updated", groupId = "notification-service-group")
    public void handleOrderStatusUpdated(OrderStatusUpdatedEvent event) {
        log.info("Received order.status.updated event — orderId: {}, {} -> {}",
            event.getOrderId(), event.getPreviousStatus(), event.getNewStatus());

        notificationService.sendOrderStatusUpdate(
            event.getUserId(),
            event.getCustomerEmail(),
            event.getOrderId(),
            event.getPreviousStatus(),
            event.getNewStatus()
        );
    }

    // ========== Event DTOs ==========

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderCreatedEvent {
        private String orderId;
        private String userId;
        private BigDecimal totalAmount;
        private String customerEmail;
        private String shippingAddress;
        private List<OrderItemEvent> items;
        private String timestamp;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderItemEvent {
        private String productId;
        private String productName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PaymentCompletedEvent {
        private String paymentId;
        private String orderId;
        private String userId;
        private BigDecimal amount;
        private String status;
        private String customerEmail;
        private String timestamp;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderStatusUpdatedEvent {
        private String orderId;
        private String userId;
        private String previousStatus;
        private String newStatus;
        private String customerEmail;
        private String timestamp;
    }
}
