package com.shopmini.modules.order.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.order.dto.CreateOrderRequest;
import com.shopmini.modules.order.dto.CreateOrderResponse;
import com.shopmini.modules.order.dto.OrderResponse;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CreateOrderResponse>> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = resolveClientIp(httpRequest);
        CreateOrderResponse response = orderService.createOrder(SecurityUtils.getCurrentUserId(), request, clientIp);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đặt hàng thành công", response));
    }

    @GetMapping
    public ApiResponse<List<OrderResponse>> getMyOrders() {
        return ApiResponse.ok(orderService.getMyOrders(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/{identifier}")
    public ApiResponse<OrderResponse> getOrderDetail(@PathVariable String identifier) {
        return ApiResponse.ok(orderService.getOrderDetail(SecurityUtils.getCurrentUserId(), identifier));
    }

    @RequestMapping(value = "/{identifier}/cancel", method = {RequestMethod.POST, RequestMethod.PATCH})
    public ApiResponse<OrderResponse> cancelOrder(@PathVariable String identifier) {
        return ApiResponse.ok(
                "Đã hủy đơn hàng",
                orderService.cancelOrder(SecurityUtils.getCurrentUserId(), identifier)
        );
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
