package com.ecommerce.platform.service;

import com.ecommerce.platform.dto.ProductDtos.ProductRequest;
import com.ecommerce.platform.dto.ProductDtos.ProductResponse;
import com.ecommerce.platform.entity.Category;
import com.ecommerce.platform.entity.Product;
import com.ecommerce.platform.exception.ResourceNotFoundException;
import com.ecommerce.platform.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryService categoryService;

    public ProductService(ProductRepository productRepository, CategoryService categoryService) {
        this.productRepository = productRepository;
        this.categoryService = categoryService;
    }

    public Page<ProductResponse> search(
            Long categoryId,
            String search,
            boolean featuredOnly,
            boolean includeInactive,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        String safeSortField = switch (sortBy == null ? "" : sortBy) {
            case "price", "name", "stockQuantity", "createdAt" -> sortBy;
            default -> "createdAt";
        };
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 50), Sort.by(direction, safeSortField));
        return productRepository.searchProducts(categoryId, cleanSearch, featuredOnly, includeInactive, pageable)
                .map(this::toResponse);
    }

    public ProductResponse findById(Long id, boolean includeInactive) {
        Product product = getEntityById(id);
        if (!includeInactive && !product.isActive()) {
            throw new ResourceNotFoundException("Product not found: " + id);
        }
        return toResponse(product);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Category category = categoryService.getEntityById(request.categoryId());
        Product product = new Product();
        applyRequest(product, request, category);
        product.setSlug(uniqueSlug(SlugUtils.toSlug(request.name())));
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = getEntityById(id);
        Category category = categoryService.getEntityById(request.categoryId());
        applyRequest(product, request, category);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = getEntityById(id);
        productRepository.delete(product);
    }

    public Product getEntityById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    private void applyRequest(Product product, ProductRequest request, Category category) {
        product.setName(request.name().trim());
        product.setDescription(request.description().trim());
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());
        product.setImageUrl(request.imageUrl());
        product.setFeatured(request.featured());
        product.setActive(request.active());
        product.setCategory(category);
    }

    private String uniqueSlug(String baseSlug) {
        String candidate = baseSlug;
        int suffix = 1;
        while (productRepository.existsBySlug(candidate)) {
            candidate = baseSlug + "-" + suffix++;
        }
        return candidate;
    }

    public ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(),
                p.getName(),
                p.getSlug(),
                p.getDescription(),
                p.getPrice(),
                p.getStockQuantity(),
                p.getImageUrl(),
                p.isFeatured(),
                p.isActive(),
                p.getCategory().getId(),
                p.getCategory().getName(),
                p.getCreatedAt()
        );
    }
}
