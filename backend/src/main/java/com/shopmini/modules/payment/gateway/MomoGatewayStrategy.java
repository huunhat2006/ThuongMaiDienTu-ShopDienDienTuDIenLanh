package com.shopmini.modules.payment.gateway;

import com.fasterxml.jackson.databind.JsonNode;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.common.util.HmacUtils;
import com.shopmini.modules.order.enums.PaymentMethod;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

@Component
public class MomoGatewayStrategy implements PaymentGatewayStrategy {

    private final RestClient client;
    private final String algorithm;
    private final String partnerCode;
    private final String accessKey;
    private final String secretKey;
    private final String endpoint;
    private final String returnUrl;
    private final String ipnUrl;

    public MomoGatewayStrategy(
            @Qualifier("momoRestClient") RestClient client,
            @Value("${app.payment.momo.algorithm}") String algorithm,
            @Value("${app.payment.momo.partner-code:}") String partnerCode,
            @Value("${app.payment.momo.access-key:}") String accessKey,
            @Value("${app.payment.momo.secret-key:}") String secretKey,
            @Value("${app.payment.momo.endpoint:https://test-payment.momo.vn/v2/gateway/api/create}") String endpoint,
            @Value("${app.payment.momo.return-url:http://localhost:5173/payment/momo-return}") String returnUrl,
            @Value("${app.payment.momo.ipn-url:http://localhost:8080/api/v1/payments/momo/ipn}") String ipnUrl
    ) {
        this.client = client;
        this.algorithm = algorithm;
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
        String amountStr = String.valueOf(amount.longValueExact());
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

        String signature = HmacUtils.sign(algorithm, secretKey, rawSignature);
        var body = Map.ofEntries(
                Map.entry("partnerCode", partnerCode), Map.entry("requestId", requestId),
                Map.entry("amount", amount.longValueExact()), Map.entry("orderId", orderCode),
                Map.entry("orderInfo", orderInfo), Map.entry("redirectUrl", returnUrl),
                Map.entry("ipnUrl", ipnUrl), Map.entry("requestType", requestType),
                Map.entry("extraData", extraData), Map.entry("lang", "vi"), Map.entry("signature", signature));
        try {
            JsonNode result = client.post().uri(endpoint).body(body).retrieve().body(JsonNode.class);
            if (result != null && result.path("resultCode").asInt(-1) == 0
                    && orderCode.equals(result.path("orderId").asText())
                    && requestId.equals(result.path("requestId").asText())) {
                return result.path("payUrl").asText(null);
            }
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "MoMo chưa cấp đường dẫn thanh toán.");
        } catch (RestClientException ex) {
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Không thể tạo giao dịch MoMo. Vui lòng thử lại.", ex);
        }
    }

    @Override
    public boolean verifyIpnSignature(Map<String, String> payload) {
        if (!StringUtils.hasText(secretKey) || payload == null) {
            return false;
        }
        if (!partnerCode.equals(payload.get("partnerCode")) || !accessKey.equals(payload.getOrDefault("accessKey", accessKey))) {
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

        return HmacUtils.verify(algorithm, secretKey, rawSignature, receivedSignature);
    }

    private String valueOrEmpty(String value) {
        return value != null ? value : "";
    }
}
