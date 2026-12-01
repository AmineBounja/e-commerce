package com.ecommerce.platform.service;

import com.ecommerce.platform.dto.DashboardDtos.AdminSummaryResponse;
import com.ecommerce.platform.entity.OrderStatus;
import com.ecommerce.platform.repository.CategoryRepository;
import com.ecommerce.platform.repository.OrderRepository;
import com.ecommerce.platform.repository.ProductRepository;
import com.ecommerce.platform.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AdminDashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public AdminDashboardService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public AdminSummaryResponse getSummary() {
        BigDecimal revenue = orderRepository.sumActiveRevenue();
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus status : OrderStatus.values()) {
            byStatus.put(status.name(), orderRepository.countByStatus(status));
        }

        return new AdminSummaryResponse(
                revenue != null ? revenue : BigDecimal.ZERO,
                totalOrders,
                pendingOrders,
                productRepository.count(),
                categoryRepository.count(),
                userRepository.count(),
                byStatus
        );
    }
}
