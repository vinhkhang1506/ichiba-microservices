package com.scalecommerce.order.infrastructure.kafka;

import com.scalecommerce.order.domain.model.Order;
import com.scalecommerce.order.domain.model.OrderStatus;
import com.scalecommerce.order.domain.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventConsumer {

    private final OrderRepository orderRepository;
    private final OrderEventProducer orderEventProducer;

    @KafkaListener(
        topics = "payment.completed",
        groupId = "order-service-group",
        containerFactory = "kafkaListenerContainerFactory"
    )
    @Transactional
    public void handlePaymentCompleted(OrderEvents.PaymentCompletedEvent event) {
        log.info("Received payment.completed event for order: {} with status: {}",
            event.getOrderId(), event.getStatus());

        try {
            Order order = orderRepository.findById(event.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found: " + event.getOrderId()));

            String previousStatus = order.getStatus().name();

            if ("SUCCESS".equals(event.getStatus())) {
                order.setStatus(OrderStatus.PAID);
                order.setPaymentId(event.getPaymentId());
                log.info("Order {} marked as PAID with payment: {}", event.getOrderId(), event.getPaymentId());
            } else {
                order.setStatus(OrderStatus.FAILED);
                log.warn("Order {} marked as FAILED due to payment failure", event.getOrderId());
            }

            orderRepository.save(order);

            // Publish order status update event (for notification service)
            OrderEvents.OrderStatusUpdatedEvent statusEvent = OrderEvents.OrderStatusUpdatedEvent.builder()
                .orderId(order.getId())
                .userId(order.getUserId())
                .previousStatus(previousStatus)
                .newStatus(order.getStatus().name())
                .customerEmail(order.getCustomerEmail())
                .timestamp(java.time.LocalDateTime.now().toString())
                .build();

            orderEventProducer.publishOrderStatusUpdatedEvent(statusEvent);

        } catch (Exception e) {
            log.error("Error processing payment.completed event for order: {}", event.getOrderId(), e);
            throw e; // Re-throw for Kafka retry
        }
    }
}
