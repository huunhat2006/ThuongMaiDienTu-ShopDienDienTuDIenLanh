package com.shopmini.common.util;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;

/**
 * Tiện ích tạo và kiểm tra chữ ký HMAC-SHA512 cho VNPay/MoMo Sandbox và IPN Webhook.
 */
public final class HmacUtils {

    private static final String HMAC_SHA512 = "HmacSHA512";

    private HmacUtils() {
    }

    public static String hmacSha512Hex(String secretKey, String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_SHA512);
            SecretKeySpec keySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), HMAC_SHA512);
            mac.init(keySpec);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(rawHmac.length * 2);
            for (byte b : rawHmac) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Cannot compute HMAC-SHA512 signature", ex);
        }
    }

    public static boolean verifyHmacSha512(String secretKey, String data, String expectedHex) {
        if (secretKey == null || data == null || expectedHex == null) {
            return false;
        }
        String computed = hmacSha512Hex(secretKey, data);
        return MessageDigest.isEqual(
                computed.toLowerCase().getBytes(StandardCharsets.UTF_8),
                expectedHex.toLowerCase().getBytes(StandardCharsets.UTF_8)
        );
    }
}
