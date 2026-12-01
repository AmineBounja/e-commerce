package com.ecommerce.platform.dto;

import java.math.BigDecimal;
import java.util.Map;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record AdminSummaryResponse(
            BigDecimal totalRevenue,
            long totalOrders,
            long pendingOrders,
            long totalProducts,
            long totalCategories,
            long totalCustomers,
            Map<String, Long> ordersByStatus
    ) {}
}
