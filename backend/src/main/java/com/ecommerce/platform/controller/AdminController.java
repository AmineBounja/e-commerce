package com.ecommerce.platform.controller;

import com.ecommerce.platform.dto.DashboardDtos.AdminSummaryResponse;
import com.ecommerce.platform.dto.OrderDtos.OrderResponse;
import com.ecommerce.platform.dto.OrderDtos.UpdateOrderStatusRequest;
import com.ecommerce.platform.dto.ProductDtos.ProductResponse;
import com.ecommerce.platform.service.AdminDashboardService;
import com.ecommerce.platform.service.OrderService;
import com.ecommerce.platform.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminDashboardService dashboardService;
    private final ProductService productService;
    private final OrderService orderService;

    public AdminController(
            AdminDashboardService dashboardService,
            ProductService productService,
            OrderService orderService
    ) {
        this.dashboardService = dashboardService;
        this.productService = productService;
        this.orderService = orderService;
    }

    @GetMapping("/summary")
    public ResponseEntity<AdminSummaryResponse> getSummary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/products")
    public ResponseEntity<Page<ProductResponse>> getAllProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(productService.search(categoryId, search, false, true, page, size, "createdAt", "desc"));
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request.status()));
    }
}
