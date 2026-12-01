package com.ecommerce.platform.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {
    private CartDtos() {}

    public record AddToCartRequest(
            @NotNull(message = "Product ID is required")
            Long productId,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            Integer quantity
    ) {}

    public record UpdateCartItemRequest(
            @NotNull(message = "Quantity is required")
            @Min(value = 0, message = "Quantity cannot be negative")
            Integer quantity
    ) {}

    public record CartItemResponse(
            Long itemId,
            Long productId,
            String productName,
            String productImageUrl,
            BigDecimal unitPrice,
            Integer quantity,
            Integer availableStock,
            BigDecimal lineTotal
    ) {}

    public record CartResponse(
            Long cartId,
            List<CartItemResponse> items,
            int totalItems,
            BigDecimal subtotal
    ) {}
}
