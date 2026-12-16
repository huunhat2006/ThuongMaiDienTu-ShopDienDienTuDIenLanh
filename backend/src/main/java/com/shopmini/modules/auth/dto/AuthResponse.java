package com.shopmini.modules.auth.dto;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        UserSummaryResponse user
) {
}
