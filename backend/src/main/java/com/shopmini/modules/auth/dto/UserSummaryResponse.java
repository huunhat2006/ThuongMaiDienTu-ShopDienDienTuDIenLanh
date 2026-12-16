package com.shopmini.modules.auth.dto;

public record UserSummaryResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String role
) {
}
