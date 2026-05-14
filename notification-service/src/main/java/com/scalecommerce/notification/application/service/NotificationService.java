package com.scalecommerce.notification.application.service;

import com.scalecommerce.notification.domain.model.Notification;
import com.scalecommerce.notification.domain.repository.NotificationRepository;
import com.scalecommerce.notification.infrastructure.email.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    public void sendOrderConfirmation(String userId, String email, String orderId, String orderDetails) {
        log.info("Sending order confirmation to: {} for order: {}", email, orderId);

        Notification notification = Notification.builder()
            .userId(userId)
            .recipientEmail(email)
            .type(Notification.NotificationType.ORDER_CONFIRMATION)
            .subject("Order Confirmation — #" + orderId.substring(0, 8))
            .content(buildOrderConfirmationContent(orderId, orderDetails))
            .referenceId(orderId)
            .status(Notification.NotificationStatus.PENDING)
            .build();

        sendNotification(notification);
    }

    public void sendPaymentSuccess(String userId, String email, String orderId, String paymentId) {
        log.info("Sending payment success notification to: {} for order: {}", email, orderId);

        Notification notification = Notification.builder()
            .userId(userId)
            .recipientEmail(email)
            .type(Notification.NotificationType.PAYMENT_SUCCESS)
            .subject("Payment Successful — Order #" + orderId.substring(0, 8))
            .content(buildPaymentSuccessContent(orderId, paymentId))
            .referenceId(orderId)
            .status(Notification.NotificationStatus.PENDING)
            .build();

        sendNotification(notification);
    }

    public void sendPaymentFailed(String userId, String email, String orderId) {
        log.info("Sending payment failed notification to: {} for order: {}", email, orderId);

        Notification notification = Notification.builder()
            .userId(userId)
            .recipientEmail(email)
            .type(Notification.NotificationType.PAYMENT_FAILED)
            .subject("Payment Failed — Order #" + orderId.substring(0, 8))
            .content(buildPaymentFailedContent(orderId))
            .referenceId(orderId)
            .status(Notification.NotificationStatus.PENDING)
            .build();

        sendNotification(notification);
    }

    public void sendOrderStatusUpdate(String userId, String email, String orderId,
                                       String previousStatus, String newStatus) {
        log.info("Sending order status update to: {} — {} -> {}", email, previousStatus, newStatus);

        Notification notification = Notification.builder()
            .userId(userId)
            .recipientEmail(email)
            .type(mapStatusToNotificationType(newStatus))
            .subject("Order Update — #" + orderId.substring(0, 8) + " is now " + newStatus)
            .content(buildStatusUpdateContent(orderId, previousStatus, newStatus))
            .referenceId(orderId)
            .status(Notification.NotificationStatus.PENDING)
            .build();

        sendNotification(notification);
    }

    private void sendNotification(Notification notification) {
        try {
            emailService.sendEmail(
                notification.getRecipientEmail(),
                notification.getSubject(),
                notification.getContent()
            );
            notification.setStatus(Notification.NotificationStatus.SENT);
            notification.setSentAt(LocalDateTime.now());
            log.info("Notification sent successfully to: {}", notification.getRecipientEmail());
        } catch (Exception e) {
            notification.setStatus(Notification.NotificationStatus.FAILED);
            notification.setFailureReason(e.getMessage());
            log.error("Failed to send notification to: {}", notification.getRecipientEmail(), e);
        }

        notificationRepository.save(notification);
    }

    private Notification.NotificationType mapStatusToNotificationType(String status) {
        return switch (status) {
            case "PAID" -> Notification.NotificationType.PAYMENT_SUCCESS;
            case "FAILED" -> Notification.NotificationType.PAYMENT_FAILED;
            case "SHIPPED" -> Notification.NotificationType.ORDER_SHIPPED;
            case "DELIVERED" -> Notification.NotificationType.ORDER_DELIVERED;
            case "CANCELLED" -> Notification.NotificationType.ORDER_CANCELLED;
            default -> Notification.NotificationType.ORDER_CONFIRMATION;
        };
    }

    private String buildOrderConfirmationContent(String orderId, String details) {
        return String.format("""
            <html>
            <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                    <h1 style="color: white; margin: 0;">🛒 Order Confirmed!</h1>
                </div>
                <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
                    <p>Your order <strong>#%s</strong> has been received and is being processed.</p>
                    <p>%s</p>
                    <p>We'll notify you when your payment is confirmed.</p>
                    <hr style="border: 1px solid #eee;">
                    <p style="color: #666; font-size: 12px;">ScaleCommerce — Thank you for shopping with us!</p>
                </div>
            </body>
            </html>
            """, orderId.substring(0, 8), details);
    }

    private String buildPaymentSuccessContent(String orderId, String paymentId) {
        return String.format("""
            <html>
            <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #11998e 0%%, #38ef7d 100%%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                    <h1 style="color: white; margin: 0;">✅ Payment Successful!</h1>
                </div>
                <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
                    <p>Payment for order <strong>#%s</strong> has been confirmed.</p>
                    <p>Transaction Reference: <strong>%s</strong></p>
                    <p>Your order is now being prepared for shipment.</p>
                </div>
            </body>
            </html>
            """, orderId.substring(0, 8), paymentId);
    }

    private String buildPaymentFailedContent(String orderId) {
        return String.format("""
            <html>
            <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #e53935 0%%, #e35d5b 100%%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                    <h1 style="color: white; margin: 0;">❌ Payment Failed</h1>
                </div>
                <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
                    <p>Unfortunately, payment for order <strong>#%s</strong> could not be processed.</p>
                    <p>Please check your payment method and try again, or contact our support team.</p>
                </div>
            </body>
            </html>
            """, orderId.substring(0, 8));
    }

    private String buildStatusUpdateContent(String orderId, String previousStatus, String newStatus) {
        return String.format("""
            <html>
            <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                    <h1 style="color: white; margin: 0;">📦 Order Update</h1>
                </div>
                <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
                    <p>Your order <strong>#%s</strong> status has changed:</p>
                    <p><strong>%s</strong> → <strong>%s</strong></p>
                </div>
            </body>
            </html>
            """, orderId.substring(0, 8), previousStatus, newStatus);
    }
}
