package com.scalecommerce.order;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.scalecommerce.order.application.client.ProductClient;
import com.scalecommerce.order.presentation.controller.OrderController;
import com.scalecommerce.order.application.service.OrderService;
import com.scalecommerce.order.presentation.dto.OrderDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.bean.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(OrderController.class)
@DisplayName("OrderController Integration Tests")
class OrderControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    @Test
    @DisplayName("POST /api/orders — should create order and return 201")
    void shouldCreateOrderAndReturn201() throws Exception {
        // Given
        OrderDTO.CreateRequest request = OrderDTO.CreateRequest.builder()
            .items(List.of(
                OrderDTO.OrderItemRequest.builder()
                    .productId("prod-001")
                    .quantity(2)
                    .build()
            ))
            .shippingAddress("123 Test Street")
            .customerEmail("test@example.com")
            .build();

        OrderDTO.Response response = OrderDTO.Response.builder()
            .id("order-001")
            .userId("user-001")
            .totalAmount(new BigDecimal("59.98"))
            .status("PENDING")
            .shippingAddress("123 Test Street")
            .customerEmail("test@example.com")
            .items(List.of(
                OrderDTO.OrderItemResponse.builder()
                    .productId("prod-001")
                    .productName("Test Product")
                    .quantity(2)
                    .unitPrice(new BigDecimal("29.99"))
                    .subtotal(new BigDecimal("59.98"))
                    .build()
            ))
            .build();

        when(orderService.createOrder(eq("user-001"), any())).thenReturn(response);

        // When/Then
        mockMvc.perform(post("/api/orders")
                .header("X-User-Id", "user-001")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value("order-001"))
            .andExpect(jsonPath("$.userId").value("user-001"))
            .andExpect(jsonPath("$.status").value("PENDING"))
            .andExpect(jsonPath("$.totalAmount").value(59.98))
            .andExpect(jsonPath("$.items[0].productName").value("Test Product"));
    }

    @Test
    @DisplayName("POST /api/orders — should return 400 for invalid request")
    void shouldReturn400ForInvalidRequest() throws Exception {
        // Missing required fields
        OrderDTO.CreateRequest invalidRequest = OrderDTO.CreateRequest.builder()
            .items(List.of())  // Empty items
            .shippingAddress("")
            .customerEmail("invalid-email")
            .build();

        mockMvc.perform(post("/api/orders")
                .header("X-User-Id", "user-001")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
            .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /api/orders/{id} — should return order by ID")
    void shouldReturnOrderById() throws Exception {
        OrderDTO.Response response = OrderDTO.Response.builder()
            .id("order-001")
            .userId("user-001")
            .totalAmount(new BigDecimal("59.98"))
            .status("PAID")
            .build();

        when(orderService.getOrderById("order-001")).thenReturn(response);

        mockMvc.perform(get("/api/orders/order-001"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value("order-001"))
            .andExpect(jsonPath("$.status").value("PAID"));
    }

    @Test
    @DisplayName("PUT /api/orders/{id}/cancel — should cancel order")
    void shouldCancelOrder() throws Exception {
        OrderDTO.Response response = OrderDTO.Response.builder()
            .id("order-001")
            .userId("user-001")
            .status("CANCELLED")
            .build();

        when(orderService.cancelOrder("order-001", "user-001")).thenReturn(response);

        mockMvc.perform(put("/api/orders/order-001/cancel")
                .header("X-User-Id", "user-001"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    @DisplayName("GET /api/orders/{id} — should return 404 for non-existent order")
    void shouldReturn404ForNonExistentOrder() throws Exception {
        when(orderService.getOrderById("nonexistent"))
            .thenThrow(new OrderService.OrderNotFoundException("Order not found"));

        mockMvc.perform(get("/api/orders/nonexistent"))
            .andExpect(status().isNotFound());
    }
}
