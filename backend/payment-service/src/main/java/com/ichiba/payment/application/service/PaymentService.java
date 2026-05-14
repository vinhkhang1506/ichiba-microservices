package com.ichiba.payment.application.service;

import com.ichiba.payment.domain.model.Payment;
import com.ichiba.payment.domain.repository.PaymentRepository;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Payment processing with Resilience4j retry.
 * Simulates payment gateway with 90% success rate.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PaymentService {

    private final PaymentRepository repo;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final Random random = new Random();

    @Retry(name = "paymentProcessing", fallbackMethod = "paymentFallback")
    public Payment processPayment(String orderId, String userId, BigDecimal amount, String email) {
        if (repo.existsByOrderId(orderId)) return repo.findByOrderId(orderId).orElseThrow();

        Payment payment = repo.save(Payment.builder()
            .orderId(orderId).userId(userId).amount(amount)
            .status(Payment.PaymentStatus.PROCESSING).build());

        // Simulate 90% success rate
        if (random.nextInt(100) < 90) {
            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            publishEvent(payment, email, "SUCCESS");
        } else {
            payment.setRetryCount(payment.getRetryCount() + 1);
            throw new RuntimeException("Payment gateway failure for order: " + orderId);
        }
        return repo.save(payment);
    }

    public Payment paymentFallback(String orderId, String userId, BigDecimal amount, String email, Exception ex) {
        log.error("Payment failed after retries for order: {}", orderId);
        Payment payment = repo.findByOrderId(orderId).orElse(
            Payment.builder().orderId(orderId).userId(userId).amount(amount).build());
        payment.setStatus(Payment.PaymentStatus.FAILED);
        payment.setFailureReason(ex.getMessage());
        Payment saved = repo.save(payment);
        publishEvent(saved, email, "FAILED");
        return saved;
    }

    private void publishEvent(Payment p, String email, String status) {
        kafkaTemplate.send("payment.completed", p.getOrderId(), Map.of(
            "paymentId", p.getId(), "orderId", p.getOrderId(), "userId", p.getUserId(),
            "amount", p.getAmount(), "status", status, "customerEmail", email,
            "timestamp", LocalDateTime.now().toString()
        ));
    }
}
