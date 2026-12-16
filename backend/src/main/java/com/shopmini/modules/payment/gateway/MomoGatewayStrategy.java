package com.shopmini.modules.payment.gateway;

import com.shopmini.common.util.HmacUtils;
import com.shopmini.modules.order.enums.PaymentMethod;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

@Component
public class MomoGatewayStrategy implements PaymentGatewayStrategy {

    private final String partnerCode;
    private final String accessKey;
    private final String secretKey;
    private final String endpoint;
    private final String returnUrl;
    private final String ipnUrl;

    public MomoGatewayStrategy(
            @Value("${app.payment.momo.partner-code:}") String partnerCode,
            @Value("${app.payment.momo.access-key:}") String accessKey,
            @Value("${app.payment.momo.secret-key:}") String secretKey,
            @Value("${app.payment.momo.endpoint:https://test-payment.momo.vn/v2/gateway/api/create}") String endpoint,
            @Value("${app.payment.momo.return-url:http://localhost:5173/payment/momo-return}") String returnUrl,
            @Value("${app.payment.momo.ipn-url:http://localhost:8080/api/v1/payments/momo/ipn}") String ipnUrl
    ) {
        this.partnerCode = partnerCode;
        this.accessKey = accessKey;
        this.secretKey = secretKey;
        this.endpoint = endpoint;
        this.returnUrl = returnUrl;
        this.ipnUrl = ipnUrl;
    }

    @Override
    public PaymentMethod getSupportedMethod() {
        return PaymentMethod.MOMO;
    }

    @Override
    public String createPaymentUrl(String orderCode, BigDecimal amount, String clientIp) {
        if (!StringUtils.hasText(partnerCode) || !StringUtils.hasText(accessKey) || !StringUtils.hasText(secretKey)) {
            return null;
        }

        String requestId = UUID.randomUUID().toString();
        String amountStr = String.valueOf(amount.longValue());
        String orderInfo = "Thanh toan don hang " + orderCode;
        String extraData = "";
        String requestType = "captureWallet";

        String rawSignature = "accessKey=" + accessKey
                + "&amount=" + amountStr
                + "&extraData=" + extraData
                + "&ipnUrl=" + ipnUrl
                + "&orderId=" + orderCode
                + "&orderInfo=" + orderInfo
                + "&partnerCode=" + partnerCode
                + "&redirectUrl=" + returnUrl
                + "&requestId=" + requestId
                + "&requestType=" + requestType;

        String signature = HmacUtils.hmacSha512Hex(secretKey, rawSignature);
        return endpoint
                + "?partnerCode=" + encode(partnerCode)
                + "&orderId=" + encode(orderCode)
                + "&requestId=" + encode(requestId)
                + "&amount=" + encode(amountStr)
                + "&orderInfo=" + encode(orderInfo)
                + "&redirectUrl=" + encode(returnUrl)
                + "&ipnUrl=" + encode(ipnUrl)
                + "&requestType=" + encode(requestType)
                + "&signature=" + encode(signature);
    }

    @Override
    public boolean verifyIpnSignature(Map<String, String> payload) {
        if (!StringUtils.hasText(secretKey) || payload == null) {
            return false;
        }
        String receivedSignature = payload.get("signature");
        if (!StringUtils.hasText(receivedSignature)) {
            return false;
        }

        String rawSignature = "accessKey=" + valueOrEmpty(payload.getOrDefault("accessKey", accessKey))
                + "&amount=" + valueOrEmpty(payload.get("amount"))
                + "&extraData=" + valueOrEmpty(payload.get("extraData"))
                + "&message=" + valueOrEmpty(payload.get("message"))
                + "&orderId=" + valueOrEmpty(payload.get("orderId"))
                + "&orderInfo=" + valueOrEmpty(payload.get("orderInfo"))
                + "&orderType=" + valueOrEmpty(payload.get("orderType"))
                + "&partnerCode=" + valueOrEmpty(payload.getOrDefault("partnerCode", partnerCode))
                + "&payType=" + valueOrEmpty(payload.get("payType"))
                + "&requestId=" + valueOrEmpty(payload.get("requestId"))
                + "&responseTime=" + valueOrEmpty(payload.get("responseTime"))
                + "&resultCode=" + valueOrEmpty(payload.get("resultCode"))
                + "&transId=" + valueOrEmpty(payload.get("transId"));

        return HmacUtils.verifyHmacSha512(secretKey, rawSignature, receivedSignature);
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private String valueOrEmpty(String value) {
        return value != null ? value : "";
    }
}
