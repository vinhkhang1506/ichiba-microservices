package com.ichiba.order.infrastructure.kafka;

import com.ichiba.order.application.service.OrderService;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

/** Consumes payment.completed events to update order status */
@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventConsumer {

    private final OrderService orderService;

    @KafkaListener(topics = "payment.completed", groupId = "order-service-group")
    public void handlePaymentCompleted(PaymentEvent event) {
        log.info("Received payment.completed: order={} status={}", event.getOrderId(), event.getStatus());
        orderService.updatePaymentStatus(
            event.getOrderId(), event.getPaymentId(), "SUCCESS".equals(event.getStatus()));
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PaymentEvent {
        private String paymentId;
        private String orderId;
        private String userId;
        private BigDecimal amount;
        private String status;
        private String customerEmail;
        private String timestamp;
    }
}
