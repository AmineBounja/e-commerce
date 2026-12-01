package com.ecommerce.platform.repository;

import com.ecommerce.platform.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
        SELECT p FROM Product p
        WHERE (:includeInactive = true OR p.active = true)
          AND (:categoryId IS NULL OR p.category.id = :categoryId)
          AND (:featuredOnly = false OR p.featured = true)
          AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Product> searchProducts(
            @Param("categoryId") Long categoryId,
            @Param("search") String search,
            @Param("featuredOnly") boolean featuredOnly,
            @Param("includeInactive") boolean includeInactive,
            Pageable pageable
    );

    boolean existsByCategoryId(Long categoryId);
    boolean existsBySlug(String slug);
}
