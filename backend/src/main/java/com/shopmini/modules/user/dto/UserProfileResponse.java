package com.shopmini.modules.user.dto;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String email,
        String fullName,
        String phone,
        String role,
        String status,
        Instant createdAt
) {
}
