package com.scalecommerce.payment.application.service;

import com.scalecommerce.payment.domain.model.Payment;
import com.scalecommerce.payment.domain.repository.PaymentRepository;
import com.scalecommerce.payment.infrastructure.kafka.PaymentEventProducer;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentEventProducer paymentEventProducer;
    private final Random random = new Random();

    /**
     * Processes payment for an order with Resilience4j retry mechanism.
     * Simulates payment gateway interaction with configurable success rate.
     */
    @Retry(name = "paymentProcessing", fallbackMethod = "paymentProcessingFallback")
    public Payment processPayment(String orderId, String userId, BigDecimal amount, String customerEmail) {
        log.info("Processing payment for order: {} amount: {}", orderId, amount);

        // Check for duplicate payment
        if (paymentRepository.existsByOrderId(orderId)) {
            log.warn("Payment already exists for order: {}", orderId);
            return paymentRepository.findByOrderId(orderId).orElseThrow();
        }

        // Create payment record
        Payment payment = Payment.builder()
            .orderId(orderId)
            .userId(userId)
            .amount(amount)
            .status(Payment.PaymentStatus.PROCESSING)
            .method(Payment.PaymentMethod.CREDIT_CARD)
            .build();

        payment = paymentRepository.save(payment);

        // Simulate payment gateway call (90% success rate)
        boolean paymentSuccess = simulatePaymentGateway();

        if (paymentSuccess) {
            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            log.info("Payment successful for order: {} txnRef: {}", orderId, payment.getTransactionRef());

            // Publish success event
            paymentEventProducer.publishPaymentCompletedEvent(
                payment.getId(), orderId, userId, amount, "SUCCESS", customerEmail);
        } else {
            payment.setRetryCount(payment.getRetryCount() + 1);
            log.warn("Payment gateway returned failure for order: {} (attempt: {})", orderId, payment.getRetryCount());

            // Throw exception to trigger retry
            throw new PaymentGatewayException("Payment gateway returned failure for order: " + orderId);
        }

        return paymentRepository.save(payment);
    }

    /**
     * Fallback method after all retries are exhausted.
     */
    public Payment paymentProcessingFallback(String orderId, String userId, BigDecimal amount,
                                              String customerEmail, Exception ex) {
        log.error("Payment processing failed after all retries for order: {} — {}", orderId, ex.getMessage());

        Payment payment = paymentRepository.findByOrderId(orderId)
            .orElse(Payment.builder()
                .orderId(orderId)
                .userId(userId)
                .amount(amount)
                .build());

        payment.setStatus(Payment.PaymentStatus.FAILED);
        payment.setFailureReason("Payment failed after maximum retries: " + ex.getMessage());

        Payment saved = paymentRepository.save(payment);

        // Publish failure event
        paymentEventProducer.publishPaymentCompletedEvent(
            saved.getId(), orderId, userId, amount, "FAILED", customerEmail);

        return saved;
    }

    @Transactional(readOnly = true)
    public Payment getPaymentByOrderId(String orderId) {
        return paymentRepository.findByOrderId(orderId)
            .orElseThrow(() -> new RuntimeException("Payment not found for order: " + orderId));
    }

    /**
     * Simulates payment gateway with 90% success rate.
     */
    private boolean simulatePaymentGateway() {
        try {
            // Simulate network latency (100-500ms)
            Thread.sleep(100 + random.nextInt(400));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return random.nextInt(100) < 90; // 90% success
    }

    public static class PaymentGatewayException extends RuntimeException {
        public PaymentGatewayException(String message) { super(message); }
    }
}
