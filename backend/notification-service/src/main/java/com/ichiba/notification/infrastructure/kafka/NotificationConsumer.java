package com.ichiba.notification.infrastructure.kafka;

import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import jakarta.mail.internet.MimeMessage;
import java.math.BigDecimal;
import java.util.List;

/**
 * Consumes Kafka events and sends email notifications via MailHog.
 * Listens to: order.created, payment.completed
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationConsumer {

    private final JavaMailSender mailSender;

    @KafkaListener(topics = "order.created", groupId = "notification-service-group")
    public void handleOrderCreated(OrderEvent event) {
        log.info("📧 Sending order confirmation to: {}", event.getCustomerEmail());
        sendEmail(event.getCustomerEmail(),
            "🛒 Order Confirmed — #" + event.getOrderId().substring(0, 8),
            "<h2>Thank you for your order!</h2>" +
            "<p>Order <strong>#" + event.getOrderId().substring(0, 8) + "</strong></p>" +
            "<p>Total: <strong>$" + event.getTotalAmount() + "</strong></p>" +
            "<p>We're processing your payment now.</p>");
    }

    @KafkaListener(topics = "payment.completed", groupId = "notification-service-group")
    public void handlePaymentCompleted(PaymentEvent event) {
        String subject = "SUCCESS".equals(event.getStatus())
            ? "✅ Payment Successful — Order #" + event.getOrderId().substring(0, 8)
            : "❌ Payment Failed — Order #" + event.getOrderId().substring(0, 8);
        String body = "SUCCESS".equals(event.getStatus())
            ? "<h2>Payment Confirmed!</h2><p>Your order is being prepared for shipment.</p>"
            : "<h2>Payment Failed</h2><p>Please check your payment method and try again.</p>";
        log.info("📧 Sending payment notification to: {}", event.getCustomerEmail());
        sendEmail(event.getCustomerEmail(), subject, body);
    }

    private void sendEmail(String to, String subject, String html) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom("noreply@ichiba.com");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText("<div style='font-family:Arial;max-width:600px;margin:0 auto;padding:20px'>" +
                html + "<hr><p style='color:#888;font-size:12px'>Ichiba Marketplace</p></div>", true);
            mailSender.send(msg);
            log.info("✅ Email sent to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to: {}", to, e);
        }
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class OrderEvent {
        private String orderId;
        private String userId;
        private BigDecimal totalAmount;
        private String customerEmail;
        private String customerName;
        private String shippingAddress;
        private List<Object> items;
        private String timestamp;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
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
