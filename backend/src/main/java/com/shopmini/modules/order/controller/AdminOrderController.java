package com.shopmini.modules.order.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.order.dto.OrderResponse;
import com.shopmini.modules.order.dto.UpdateOrderStatusRequest;
import com.shopmini.modules.order.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ApiResponse<List<OrderResponse>> getOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword
    ) {
        return ApiResponse.ok(orderService.getAdminOrders(status, keyword));
    }

    @PatchMapping("/{identifier}/status")
    public ApiResponse<OrderResponse> updateOrderStatus(
            @PathVariable String identifier,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return ApiResponse.ok(
                "Cập nhật trạng thái đơn hàng thành công",
                orderService.adminUpdateOrderStatus(identifier, request.orderStatus())
        );
    }
}
