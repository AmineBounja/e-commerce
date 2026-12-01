package com.ecommerce.platform.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public final class ProductDtos {
    private ProductDtos() {}

    public record ProductRequest(
            @NotBlank(message = "Product name is required")
            @Size(min = 2, max = 160)
            String name,

            @NotBlank(message = "Description is required")
            @Size(max = 2000)
            String description,

            @NotNull(message = "Price is required")
            @DecimalMin(value = "0.01", message = "Price must be greater than 0")
            BigDecimal price,

            @NotNull(message = "Stock quantity is required")
            @Min(value = 0, message = "Stock quantity cannot be negative")
            Integer stockQuantity,

            @Size(max = 600)
            String imageUrl,

            boolean featured,

            boolean active,

            @NotNull(message = "Category is required")
            Long categoryId
    ) {}

    public record ProductResponse(
            Long id,
            String name,
            String slug,
            String description,
            BigDecimal price,
            Integer stockQuantity,
            String imageUrl,
            boolean featured,
            boolean active,
            Long categoryId,
            String categoryName,
            Instant createdAt
    ) {}
}
