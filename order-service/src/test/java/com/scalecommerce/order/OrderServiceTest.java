package com.scalecommerce.order;

import com.scalecommerce.order.application.client.ProductClient;
import com.scalecommerce.order.application.service.OrderService;
import com.scalecommerce.order.domain.model.Order;
import com.scalecommerce.order.domain.model.OrderStatus;
import com.scalecommerce.order.domain.repository.OrderRepository;
import com.scalecommerce.order.infrastructure.kafka.OrderEventProducer;
import com.scalecommerce.order.presentation.dto.OrderDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("OrderService Unit Tests")
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductClient productClient;

    @Mock
    private OrderEventProducer orderEventProducer;

    @InjectMocks
    private OrderService orderService;

    private ProductClient.ProductResponse mockProduct;
    private OrderDTO.CreateRequest createRequest;

    @BeforeEach
    void setUp() {
        mockProduct = ProductClient.ProductResponse.builder()
            .id("prod-001")
            .name("Test Product")
            .price(new BigDecimal("29.99"))
            .stockQuantity(100)
            .active(true)
            .build();

        createRequest = OrderDTO.CreateRequest.builder()
            .items(List.of(
                OrderDTO.OrderItemRequest.builder()
                    .productId("prod-001")
                    .quantity(2)
                    .build()
            ))
            .shippingAddress("123 Test Street")
            .customerEmail("test@example.com")
            .build();
    }

    @Nested
    @DisplayName("Order Creation")
    class OrderCreation {

        @Test
        @DisplayName("Should create order successfully when product is available")
        void shouldCreateOrderSuccessfully() {
            // Given
            when(productClient.getProduct("prod-001")).thenReturn(mockProduct);
            when(productClient.decreaseStock(eq("prod-001"), eq(2))).thenReturn(mockProduct);
            when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
                Order order = invocation.getArgument(0);
                order.setId("order-001");
                return order;
            });

            // When
            OrderDTO.Response response = orderService.createOrder("user-001", createRequest);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.getUserId()).isEqualTo("user-001");
            assertThat(response.getStatus()).isEqualTo("PENDING");
            assertThat(response.getItems()).hasSize(1);
            assertThat(response.getTotalAmount()).isEqualByComparingTo(new BigDecimal("59.98"));

            // Verify Kafka event was published
            verify(orderEventProducer).publishOrderCreatedEvent(any());
        }

        @Test
        @DisplayName("Should throw exception when product is not found")
        void shouldThrowExceptionWhenProductNotFound() {
            // Given
            when(productClient.getProduct("prod-001")).thenReturn(null);

            // When/Then
            assertThatThrownBy(() -> orderService.createOrder("user-001", createRequest))
                .isInstanceOf(OrderService.OrderProcessingException.class)
                .hasMessageContaining("Product not found or service unavailable");
        }

        @Test
        @DisplayName("Should throw exception when product is inactive")
        void shouldThrowExceptionWhenProductInactive() {
            // Given
            mockProduct.setActive(false);
            when(productClient.getProduct("prod-001")).thenReturn(mockProduct);

            // When/Then
            assertThatThrownBy(() -> orderService.createOrder("user-001", createRequest))
                .isInstanceOf(OrderService.OrderProcessingException.class)
                .hasMessageContaining("Product is inactive");
        }

        @Test
        @DisplayName("Should throw exception when stock is insufficient")
        void shouldThrowExceptionWhenInsufficientStock() {
            // Given
            mockProduct.setStockQuantity(1); // Only 1 in stock, requesting 2
            when(productClient.getProduct("prod-001")).thenReturn(mockProduct);

            // When/Then
            assertThatThrownBy(() -> orderService.createOrder("user-001", createRequest))
                .isInstanceOf(OrderService.OrderProcessingException.class)
                .hasMessageContaining("Insufficient stock");
        }

        @Test
        @DisplayName("Should throw exception when stock reservation fails")
        void shouldThrowExceptionWhenStockReservationFails() {
            // Given
            when(productClient.getProduct("prod-001")).thenReturn(mockProduct);
            when(productClient.decreaseStock(eq("prod-001"), eq(2))).thenReturn(null);

            // When/Then
            assertThatThrownBy(() -> orderService.createOrder("user-001", createRequest))
                .isInstanceOf(OrderService.OrderProcessingException.class)
                .hasMessageContaining("Failed to reserve stock");
        }
    }

    @Nested
    @DisplayName("Order Retrieval")
    class OrderRetrieval {

        @Test
        @DisplayName("Should return order by ID")
        void shouldReturnOrderById() {
            // Given
            Order order = Order.builder()
                .id("order-001")
                .userId("user-001")
                .totalAmount(new BigDecimal("59.98"))
                .status(OrderStatus.PENDING)
                .shippingAddress("123 Test Street")
                .customerEmail("test@example.com")
                .build();

            when(orderRepository.findById("order-001")).thenReturn(Optional.of(order));

            // When
            OrderDTO.Response response = orderService.getOrderById("order-001");

            // Then
            assertThat(response.getId()).isEqualTo("order-001");
            assertThat(response.getStatus()).isEqualTo("PENDING");
        }

        @Test
        @DisplayName("Should throw exception when order not found")
        void shouldThrowExceptionWhenOrderNotFound() {
            when(orderRepository.findById("nonexistent")).thenReturn(Optional.empty());

            assertThatThrownBy(() -> orderService.getOrderById("nonexistent"))
                .isInstanceOf(OrderService.OrderNotFoundException.class);
        }
    }

    @Nested
    @DisplayName("Order Cancellation")
    class OrderCancellation {

        @Test
        @DisplayName("Should cancel pending order")
        void shouldCancelPendingOrder() {
            // Given
            Order order = Order.builder()
                .id("order-001")
                .userId("user-001")
                .totalAmount(new BigDecimal("59.98"))
                .status(OrderStatus.PENDING)
                .customerEmail("test@example.com")
                .build();

            when(orderRepository.findById("order-001")).thenReturn(Optional.of(order));
            when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArgument(0));

            // When
            OrderDTO.Response response = orderService.cancelOrder("order-001", "user-001");

            // Then
            assertThat(response.getStatus()).isEqualTo("CANCELLED");
            verify(orderEventProducer).publishOrderStatusUpdatedEvent(any());
        }

        @Test
        @DisplayName("Should not cancel order from different user")
        void shouldNotCancelOrderFromDifferentUser() {
            // Given
            Order order = Order.builder()
                .id("order-001")
                .userId("user-001")
                .status(OrderStatus.PENDING)
                .build();

            when(orderRepository.findById("order-001")).thenReturn(Optional.of(order));

            // When/Then
            assertThatThrownBy(() -> orderService.cancelOrder("order-001", "user-002"))
                .isInstanceOf(OrderService.OrderProcessingException.class)
                .hasMessageContaining("Unauthorized");
        }

        @Test
        @DisplayName("Should not cancel shipped order")
        void shouldNotCancelShippedOrder() {
            // Given
            Order order = Order.builder()
                .id("order-001")
                .userId("user-001")
                .status(OrderStatus.SHIPPED)
                .build();

            when(orderRepository.findById("order-001")).thenReturn(Optional.of(order));

            // When/Then
            assertThatThrownBy(() -> orderService.cancelOrder("order-001", "user-001"))
                .isInstanceOf(OrderService.OrderProcessingException.class)
                .hasMessageContaining("Cannot cancel order in status");
        }
    }
}
