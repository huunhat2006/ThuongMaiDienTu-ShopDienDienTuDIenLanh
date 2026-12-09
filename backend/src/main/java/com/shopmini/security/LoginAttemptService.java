package com.shopmini.security;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Giới hạn đăng nhập sai tối đa 5 lần; tạm khóa 15 phút theo FR-AUTH-01.
 */
@Service
public class LoginAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long LOCK_SECONDS = 15 * 60L;

    private record AttemptRecord(int count, Instant lockedUntil) {
    }

    private final Map<String, AttemptRecord> attempts = new ConcurrentHashMap<>();

    public void loginSucceeded(String email) {
        if (email != null) {
            attempts.remove(email.toLowerCase());
        }
    }

    public void loginFailed(String email) {
        if (email == null) {
            return;
        }
        String key = email.toLowerCase();
        attempts.compute(key, (k, existing) -> {
            if (existing == null || (existing.lockedUntil() != null && Instant.now().isAfter(existing.lockedUntil()))) {
                return new AttemptRecord(1, null);
            }
            int nextCount = existing.count() + 1;
            Instant lockTime = nextCount >= MAX_ATTEMPTS ? Instant.now().plusSeconds(LOCK_SECONDS) : null;
            return new AttemptRecord(nextCount, lockTime);
        });
    }

    public boolean isBlocked(String email) {
        if (email == null) {
            return false;
        }
        AttemptRecord record = attempts.get(email.toLowerCase());
        if (record == null || record.lockedUntil() == null) {
            return false;
        }
        if (Instant.now().isAfter(record.lockedUntil())) {
            attempts.remove(email.toLowerCase());
            return false;
        }
        return true;
    }
}
