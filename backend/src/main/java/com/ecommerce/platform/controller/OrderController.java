package com.ecommerce.platform.controller;

import com.ecommerce.platform.dto.OrderDtos.CreateOrderRequest;
import com.ecommerce.platform.dto.OrderDtos.OrderResponse;
import com.ecommerce.platform.security.UserPrincipal;
import com.ecommerce.platform.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOrderRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(principal.getId(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> myOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getUserOrders(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        boolean isAdmin = "ADMIN".equals(principal.getRoleName());
        return ResponseEntity.ok(orderService.getOrderByIdForUser(id, principal.getId(), isAdmin));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        boolean isAdmin = "ADMIN".equals(principal.getRoleName());
        return ResponseEntity.ok(orderService.cancelOrder(id, principal.getId(), isAdmin));
    }
}
