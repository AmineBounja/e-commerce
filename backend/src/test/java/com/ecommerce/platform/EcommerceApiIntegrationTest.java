package com.ecommerce.platform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EcommerceApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullEcommerceFlowWithJwtAndRoleEnforcement() throws Exception {
        // 1. Public catalog endpoints work without authentication
        MvcResult productsRes = mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andReturn();
        JsonNode productsJson = objectMapper.readTree(productsRes.getResponse().getContentAsString());
        assertThat(productsJson.get("content").size()).isGreaterThanOrEqualTo(1);
        long firstProductId = productsJson.get("content").get(0).get("id").asLong();
        int initialStock = productsJson.get("content").get(0).get("stockQuantity").asInt();

        // 2. Register a new CUSTOMER
        String registerPayload = objectMapper.writeValueAsString(Map.of(
                "fullName", "Sara El Amrani",
                "email", "sara.test@shop.com",
                "password", "Secret@2026"
        ));
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();
        String customerToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        // 3. CUSTOMER is forbidden from accessing admin endpoints
        mockMvc.perform(get("/api/admin/summary")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // 4. CUSTOMER adds item to cart and places an order
        String cartPayload = objectMapper.writeValueAsString(Map.of(
                "productId", firstProductId,
                "quantity", 2
        ));
        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cartPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2));

        String orderPayload = objectMapper.writeValueAsString(Map.of(
                "shippingAddress", "15 Rue Zerktouni",
                "shippingCity", "Rabat",
                "shippingPostalCode", "10000",
                "phone", "+212611223344"
        ));
        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andReturn();
        long orderId = objectMapper.readTree(orderRes.getResponse().getContentAsString()).get("id").asLong();

        // Verify stock was decremented
        mockMvc.perform(get("/api/products/" + firstProductId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(initialStock - 2));

        // 5. ADMIN logs in, views summary, and updates order status to SHIPPED
        String adminLogin = objectMapper.writeValueAsString(Map.of(
                "email", "admin@shop.com",
                "password", "Admin@2026"
        ));
        MvcResult adminLoginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();
        String adminToken = objectMapper.readTree(adminLoginRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/admin/summary")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").isNumber());

        mockMvc.perform(patch("/api/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "SHIPPED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));

        // 6. CUSTOMER sees updated order status
        mockMvc.perform(get("/api/orders/my")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("SHIPPED"));
    }
}
