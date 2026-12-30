package com.shopmini.modules.payment.gateway;

import com.shopmini.common.util.HmacUtils;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

import java.util.HashMap;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MomoGatewayStrategyTest {
    @Test
    void captureWalletUsesConfiguredAccessKeyAndOnlyTheConfiguredAlgorithm() {
        String secret = UUID.randomUUID().toString();
        var gateway = new MomoGatewayStrategy(RestClient.create(), "HmacSHA256", "SHOP", "api", secret,
                "https://example.invalid/create", "https://example.invalid/return", "https://example.invalid/ipn");
        var ipn = new HashMap<String, String>();
        ipn.put("partnerCode", "SHOP");
        ipn.put("amount", "9500000");
        ipn.put("orderId", "OD1");
        ipn.put("resultCode", "0");
        ipn.put("transId", "123");
        String raw = "accessKey=api&amount=9500000&extraData=&message=&orderId=OD1"
                + "&orderInfo=&orderType=&partnerCode=SHOP&payType=&requestId=&responseTime=&resultCode=0&transId=123";
        ipn.put("signature", HmacUtils.sign("HmacSHA256", secret, raw));
        assertTrue(gateway.verifyIpnSignature(ipn));
        ipn.put("signature", HmacUtils.hmacSha512Hex(secret, raw));
        assertFalse(gateway.verifyIpnSignature(ipn));
    }
}
