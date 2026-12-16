package com.shopmini.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public record UpdateOrderStatusRequest(
        @NotBlank(message = "Trạng thái đơn hàng không được để trống")
        @JsonAlias("status")
        String orderStatus
) {
}
