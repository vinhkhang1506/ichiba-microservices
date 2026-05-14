package com.scalecommerce.order.infrastructure.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

import java.util.concurrent.CompletableFuture;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public static final String TOPIC_ORDER_CREATED = "order.created";
    public static final String TOPIC_ORDER_STATUS_UPDATED = "order.status.updated";

    public void publishOrderCreatedEvent(OrderEvents.OrderCreatedEvent event) {
        log.info("Publishing order.created event for order: {}", event.getOrderId());

        CompletableFuture<SendResult<String, Object>> future =
            kafkaTemplate.send(TOPIC_ORDER_CREATED, event.getOrderId(), event);

        future.whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("Failed to publish order.created event for order: {}", event.getOrderId(), ex);
            } else {
                log.info("Successfully published order.created event for order: {} to partition: {} offset: {}",
                    event.getOrderId(),
                    result.getRecordMetadata().partition(),
                    result.getRecordMetadata().offset());
            }
        });
    }

    public void publishOrderStatusUpdatedEvent(OrderEvents.OrderStatusUpdatedEvent event) {
        log.info("Publishing order.status.updated event for order: {} -> {}", event.getOrderId(), event.getNewStatus());

        CompletableFuture<SendResult<String, Object>> future =
            kafkaTemplate.send(TOPIC_ORDER_STATUS_UPDATED, event.getOrderId(), event);

        future.whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("Failed to publish order.status.updated event for order: {}", event.getOrderId(), ex);
            } else {
                log.info("Successfully published order.status.updated event for order: {}", event.getOrderId());
            }
        });
    }
}
