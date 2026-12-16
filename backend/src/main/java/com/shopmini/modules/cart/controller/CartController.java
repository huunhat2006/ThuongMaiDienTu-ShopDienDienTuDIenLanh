package com.shopmini.modules.cart.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.cart.dto.AddCartItemRequest;
import com.shopmini.modules.cart.dto.CartResponse;
import com.shopmini.modules.cart.dto.UpdateCartItemRequest;
import com.shopmini.modules.cart.service.CartService;
import com.shopmini.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ApiResponse<CartResponse> getCart() {
        return ApiResponse.ok(cartService.getCart(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/items")
    public ApiResponse<CartResponse> addItem(@Valid @RequestBody AddCartItemRequest request) {
        return ApiResponse.ok("Đã thêm sản phẩm vào giỏ hàng", cartService.addItem(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/items/{id}")
    public ApiResponse<CartResponse> updateItem(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        return ApiResponse.ok("Cập nhật số lượng thành công", cartService.updateItemQuantity(SecurityUtils.getCurrentUserId(), id, request));
    }

    @DeleteMapping("/items/{id}")
    public ApiResponse<CartResponse> removeItem(@PathVariable Long id) {
        return ApiResponse.ok("Đã xóa sản phẩm khỏi giỏ hàng", cartService.removeItem(SecurityUtils.getCurrentUserId(), id));
    }
}
