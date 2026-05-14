package com.ichiba.order.infrastructure.kafka;

import com.ichiba.order.domain.model.Order;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publishOrderCreated(Order order) {
        var event = OrderCreatedEvent.builder()
            .orderId(order.getId()).userId(order.getUserId())
            .totalAmount(order.getTotalAmount())
            .customerEmail(order.getCustomerEmail())
            .customerName(order.getCustomerName())
            .shippingAddress(order.getShippingAddress())
            .items(order.getItems().stream().map(i ->
                OrderItemEvent.builder()
                    .productId(i.getProductId()).productName(i.getProductName())
                    .quantity(i.getQuantity()).unitPrice(i.getUnitPrice())
                    .subtotal(i.getSubtotal()).build()).toList())
            .timestamp(LocalDateTime.now().toString())
            .build();

        kafkaTemplate.send("order.created", order.getId(), event)
            .whenComplete((r, ex) -> {
                if (ex != null) log.error("Failed to publish order.created: {}", order.getId(), ex);
                else log.info("Published order.created: {}", order.getId());
            });
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderCreatedEvent {
        private String orderId;
        private String userId;
        private BigDecimal totalAmount;
        private String customerEmail;
        private String customerName;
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
}
