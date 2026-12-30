package com.shopmini.common.util;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;

public final class HmacUtils {

    private static final String HMAC_SHA512 = "HmacSHA512";

    private HmacUtils() {
    }

    public static String hmacSha512Hex(String secretKey, String data) {
        return sign(HMAC_SHA512, secretKey, data);
    }

    public static String sign(String algorithm, String secretKey, String data) {
        if (!HMAC_SHA512.equals(algorithm) && !"HmacSHA256".equals(algorithm)) {
            throw new IllegalArgumentException("Unsupported payment HMAC");
        }
        try {
            Mac mac = Mac.getInstance(algorithm);
            SecretKeySpec keySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), algorithm);
            mac.init(keySpec);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(rawHmac.length * 2);
            for (byte b : rawHmac) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Cannot compute HMAC signature", ex);
        }
    }

    public static boolean verifyHmacSha512(String secretKey, String data, String expectedHex) {
        return verify(HMAC_SHA512, secretKey, data, expectedHex);
    }

    public static boolean verify(String algorithm, String secretKey, String data, String expectedHex) {
        if (secretKey == null || data == null || expectedHex == null) {
            return false;
        }
        String computed = sign(algorithm, secretKey, data);
        return MessageDigest.isEqual(
                computed.toLowerCase().getBytes(StandardCharsets.UTF_8),
                expectedHex.toLowerCase().getBytes(StandardCharsets.UTF_8)
        );
    }
}
