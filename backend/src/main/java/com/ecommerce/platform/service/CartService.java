package com.ecommerce.platform.service;

import com.ecommerce.platform.dto.CartDtos.*;
import com.ecommerce.platform.entity.Cart;
import com.ecommerce.platform.entity.CartItem;
import com.ecommerce.platform.entity.Product;
import com.ecommerce.platform.entity.User;
import com.ecommerce.platform.exception.BadRequestException;
import com.ecommerce.platform.exception.ResourceNotFoundException;
import com.ecommerce.platform.repository.CartRepository;
import com.ecommerce.platform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public CartService(CartRepository cartRepository, UserRepository userRepository, ProductService productService) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional
    public CartResponse getCart(Long userId) {
        return toResponse(getOrCreateCart(userId));
    }

    @Transactional
    public CartResponse addItem(Long userId, AddToCartRequest request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productService.getEntityById(request.productId());
        if (!product.isActive()) {
            throw new BadRequestException("This product is currently unavailable");
        }

        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);

        int desiredQty = request.quantity() + (existing != null ? existing.getQuantity() : 0);
        if (desiredQty > product.getStockQuantity()) {
            throw new BadRequestException("Insufficient stock for " + product.getName() + " (available: " + product.getStockQuantity() + ")");
        }

        if (existing != null) {
            existing.setQuantity(desiredQty);
        } else {
            cart.getItems().add(new CartItem(cart, product, request.quantity()));
        }
        cart.setUpdatedAt(Instant.now());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse updateItemQuantity(Long userId, Long itemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found: " + itemId));

        if (request.quantity() == 0) {
            cart.getItems().remove(item);
        } else {
            int available = item.getProduct().getStockQuantity();
            if (request.quantity() > available) {
                throw new BadRequestException("Insufficient stock for " + item.getProduct().getName() + " (available: " + available + ")");
            }
            item.setQuantity(request.quantity());
        }

        cart.setUpdatedAt(Instant.now());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        Cart cart = getOrCreateCart(userId);
        boolean removed = cart.getItems().removeIf(i -> i.getId().equals(itemId));
        if (!removed) {
            throw new ResourceNotFoundException("Cart item not found: " + itemId);
        }
        cart.setUpdatedAt(Instant.now());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        cart.setUpdatedAt(Instant.now());
        return toResponse(cartRepository.save(cart));
    }

    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            return cartRepository.save(new Cart(user));
        });
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> items = cart.getItems().stream()
                .map(item -> {
                    Product p = item.getProduct();
                    BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                    return new CartItemResponse(
                            item.getId(),
                            p.getId(),
                            p.getName(),
                            p.getImageUrl(),
                            p.getPrice(),
                            item.getQuantity(),
                            p.getStockQuantity(),
                            lineTotal
                    );
                })
                .toList();

        int totalItems = items.stream().mapToInt(CartItemResponse::quantity).sum();
        BigDecimal subtotal = items.stream()
                .map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(cart.getId(), items, totalItems, subtotal);
    }
}
