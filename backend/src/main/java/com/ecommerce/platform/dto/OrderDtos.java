package com.ecommerce.platform.dto;

import com.ecommerce.platform.entity.OrderStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {}

    public record CreateOrderRequest(
            @NotBlank(message = "Shipping address is required")
            @Size(max = 300)
            String shippingAddress,

            @NotBlank(message = "City is required")
            @Size(max = 120)
            String shippingCity,

            @NotBlank(message = "Postal code is required")
            @Size(max = 30)
            String shippingPostalCode,

            @NotBlank(message = "Phone number is required")
            @Size(max = 40)
            String phone
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull(message = "Status is required")
            OrderStatus status
    ) {}

    public record OrderItemResponse(
            Long id,
            Long productId,
            String productName,
            BigDecimal unitPrice,
            Integer quantity,
            BigDecimal lineTotal
    ) {}

    public record OrderResponse(
            Long id,
            String orderNumber,
            Long userId,
            String customerName,
            String customerEmail,
            OrderStatus status,
            BigDecimal totalAmount,
            String shippingAddress,
            String shippingCity,
            String shippingPostalCode,
            String phone,
            List<OrderItemResponse> items,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
