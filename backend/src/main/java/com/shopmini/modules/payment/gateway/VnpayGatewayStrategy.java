package com.shopmini.modules.payment.gateway;

import com.shopmini.common.util.HmacUtils;
import com.shopmini.modules.order.enums.PaymentMethod;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Component
public class VnpayGatewayStrategy implements PaymentGatewayStrategy {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNP_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final String tmnCode;
    private final String hashSecret;
    private final String payUrl;
    private final String returnUrl;

    public VnpayGatewayStrategy(
            @Value("${app.payment.vnpay.tmn-code:}") String tmnCode,
            @Value("${app.payment.vnpay.hash-secret:}") String hashSecret,
            @Value("${app.payment.vnpay.pay-url:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}") String payUrl,
            @Value("${app.payment.vnpay.return-url:http://localhost:5173/payment/vnpay-return}") String returnUrl
    ) {
        this.tmnCode = tmnCode;
        this.hashSecret = hashSecret;
        this.payUrl = payUrl;
        this.returnUrl = returnUrl;
    }

    @Override
    public PaymentMethod getSupportedMethod() {
        return PaymentMethod.VNPAY;
    }

    @Override
    public String createPaymentUrl(String orderCode, BigDecimal amount, String clientIp) {
        if (!StringUtils.hasText(tmnCode) || !StringUtils.hasText(hashSecret)) {
            return null;
        }

        ZonedDateTime now = ZonedDateTime.now(VN_ZONE);
        long vnpAmount = amount.multiply(BigDecimal.valueOf(100)).longValue();

        TreeMap<String, String> params = new TreeMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", tmnCode);
        params.put("vnp_Amount", String.valueOf(vnpAmount));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", orderCode);
        params.put("vnp_OrderInfo", "Thanh toan don hang " + orderCode);
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", returnUrl);
        params.put("vnp_IpAddr", StringUtils.hasText(clientIp) ? clientIp : "127.0.0.1");
        params.put("vnp_CreateDate", now.format(VNP_TIME));
        params.put("vnp_ExpireDate", now.plusMinutes(15).format(VNP_TIME));

        String query = buildCanonicalQuery(params);
        String secureHash = HmacUtils.hmacSha512Hex(hashSecret, query);
        return payUrl + "?" + query + "&vnp_SecureHash=" + secureHash;
    }

    @Override
    public boolean verifyIpnSignature(Map<String, String> payload) {
        if (!StringUtils.hasText(hashSecret) || payload == null) {
            return false;
        }
        if (!tmnCode.equals(payload.getOrDefault("vnp_TmnCode", tmnCode))) return false;
        String receivedHash = payload.get("vnp_SecureHash");
        if (!StringUtils.hasText(receivedHash)) {
            return false;
        }

        TreeMap<String, String> sorted = new TreeMap<>();
        payload.forEach((key, value) -> {
            if (StringUtils.hasText(key)
                    && StringUtils.hasText(value)
                    && !"vnp_SecureHash".equals(key)
                    && !"vnp_SecureHashType".equals(key)) {
                sorted.put(key, value);
            }
        });

        String hashData = buildCanonicalQuery(sorted);
        return HmacUtils.verifyHmacSha512(hashSecret, hashData, receivedHash);
    }

    private String buildCanonicalQuery(TreeMap<String, String> params) {
        return params.entrySet().stream()
                .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8)
                        + "="
                        + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));
    }
}
