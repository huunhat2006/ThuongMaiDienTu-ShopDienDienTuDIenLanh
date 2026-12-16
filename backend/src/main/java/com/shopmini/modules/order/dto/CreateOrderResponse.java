package com.shopmini.modules.order.dto;

public record CreateOrderResponse(
        OrderResponse order,
        String paymentUrl
) {
}
