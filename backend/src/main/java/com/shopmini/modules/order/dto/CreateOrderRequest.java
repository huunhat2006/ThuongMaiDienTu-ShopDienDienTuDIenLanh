package com.shopmini.modules.order.dto;

import com.shopmini.modules.order.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CreateOrderRequest(
        String shippingAddressSnapshot,
        Long addressId,
        @Valid
        List<CreateOrderItemRequest> items,
        String voucherCode,
        @NotNull(message = "Phương thức thanh toán không được để trống")
        PaymentMethod paymentMethod
) {
}
