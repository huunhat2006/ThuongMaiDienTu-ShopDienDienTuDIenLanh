package com.shopmini.modules.payment.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.payment.service.PaymentService;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @RequestMapping(value = {"/vnpay/ipn", "/vnpay-ipn"}, method = {RequestMethod.GET, RequestMethod.POST})
    public ApiResponse<Map<String, Object>> vnpayIpn(
            @RequestParam Map<String, String> queryParams,
            @RequestBody(required = false) Map<String, Object> bodyParams
    ) {
        Map<String, String> merged = mergeParams(queryParams, bodyParams);
        return ApiResponse.ok("VNPay IPN processed", paymentService.handleVnpayIpn(merged));
    }

    @RequestMapping(value = {"/momo/ipn", "/momo-ipn"}, method = {RequestMethod.POST, RequestMethod.GET})
    public ApiResponse<Map<String, Object>> momoIpn(
            @RequestParam Map<String, String> queryParams,
            @RequestBody(required = false) Map<String, Object> bodyParams
    ) {
        Map<String, String> merged = mergeParams(queryParams, bodyParams);
        return ApiResponse.ok("MoMo IPN processed", paymentService.handleMomoIpn(merged));
    }

    private Map<String, String> mergeParams(Map<String, String> queryParams, Map<String, Object> bodyParams) {
        Map<String, String> merged = new HashMap<>(queryParams);
        if (bodyParams != null) {
            bodyParams.forEach((k, v) -> {
                if (v != null) {
                    merged.put(k, String.valueOf(v));
                }
            });
        }
        return merged;
    }
}
