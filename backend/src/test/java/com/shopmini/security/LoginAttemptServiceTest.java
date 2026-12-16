package com.shopmini.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LoginAttemptServiceTest {

    @Test
    void shouldLockAfterFiveFailedAttemptsAndResetOnSuccess() {
        LoginAttemptService service = new LoginAttemptService();
        String email = "user@shopmini.vn";

        for (int i = 0; i < 4; i++) {
            service.loginFailed(email);
            assertFalse(service.isBlocked(email));
        }
        service.loginFailed(email);
        assertTrue(service.isBlocked(email));

        service.loginSucceeded(email);
        assertFalse(service.isBlocked(email));
    }
}
