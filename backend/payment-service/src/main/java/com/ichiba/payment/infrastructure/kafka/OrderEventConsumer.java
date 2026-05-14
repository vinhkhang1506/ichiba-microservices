package com.ichiba.payment.infrastructure.kafka;

import com.ichiba.payment.application.service.PaymentService;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventConsumer {
    private final PaymentService paymentService;

    @KafkaListener(topics = "order.created", groupId = "payment-service-group")
    public void handleOrderCreated(OrderCreatedEvent event) {
        log.info("Received order.created: {}", event.getOrderId());
        try {
            paymentService.processPayment(event.getOrderId(), event.getUserId(),
                event.getTotalAmount(), event.getCustomerEmail());
        } catch (Exception e) {
            log.error("Payment processing failed: {}", event.getOrderId(), e);
        }
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderCreatedEvent {
        private String orderId;
        private String userId;
        private BigDecimal totalAmount;
        private String customerEmail;
        private String customerName;
        private String shippingAddress;
        private List<Object> items;
        private String timestamp;
    }
}
