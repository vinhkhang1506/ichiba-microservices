package com.scalecommerce.payment.infrastructure.kafka;

import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public static final String TOPIC_PAYMENT_COMPLETED = "payment.completed";

    public void publishPaymentCompletedEvent(String paymentId, String orderId, String userId,
                                              BigDecimal amount, String status, String customerEmail) {
        PaymentCompletedEvent event = PaymentCompletedEvent.builder()
            .paymentId(paymentId)
            .orderId(orderId)
            .userId(userId)
            .amount(amount)
            .status(status)
            .customerEmail(customerEmail)
            .timestamp(LocalDateTime.now().toString())
            .build();

        log.info("Publishing payment.completed event: orderId={}, status={}", orderId, status);

        kafkaTemplate.send(TOPIC_PAYMENT_COMPLETED, orderId, event)
            .whenComplete((result, ex) -> {
                if (ex != null) {
                    log.error("Failed to publish payment.completed event for order: {}", orderId, ex);
                } else {
                    log.info("Published payment.completed event for order: {} to partition: {}",
                        orderId, result.getRecordMetadata().partition());
                }
            });
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PaymentCompletedEvent {
        private String paymentId;
        private String orderId;
        private String userId;
        private BigDecimal amount;
        private String status;
        private String customerEmail;
        private String timestamp;
    }
}
