package com.shopmini.modules.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record AddressResponse(
        Long id,
        String recipientName,
        String phone,
        String addressDetail,
        @JsonProperty("isDefault")
        boolean isDefault
) {
}
