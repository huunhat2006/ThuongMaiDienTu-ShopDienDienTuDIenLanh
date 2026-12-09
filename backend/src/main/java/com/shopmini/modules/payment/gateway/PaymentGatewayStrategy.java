package com.shopmini.modules.payment.gateway;

import com.shopmini.modules.order.enums.PaymentMethod;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Strategy interface cho cổng thanh toán Sandbox (VNPay, MoMo).
 */
public interface PaymentGatewayStrategy {

    PaymentMethod getSupportedMethod();

    String createPaymentUrl(String orderCode, BigDecimal amount, String clientIp);

    boolean verifyIpnSignature(Map<String, String> payload);
}
