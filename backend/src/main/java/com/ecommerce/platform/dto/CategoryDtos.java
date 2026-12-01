package com.ecommerce.platform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class CategoryDtos {
    private CategoryDtos() {}

    public record CategoryRequest(
            @NotBlank(message = "Category name is required")
            @Size(min = 2, max = 100)
            String name,

            @Size(max = 400)
            String description,

            @Size(max = 500)
            String imageUrl
    ) {}

    public record CategoryResponse(
            Long id,
            String name,
            String slug,
            String description,
            String imageUrl
    ) {}
}
