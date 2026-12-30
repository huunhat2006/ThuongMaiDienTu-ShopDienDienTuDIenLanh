package com.shopmini.modules.payment.controller;

import org.springframework.http.ResponseEntity;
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
    public Map<String, Object> vnpayIpn(
            @RequestParam Map<String, String> queryParams,
            @RequestBody(required = false) Map<String, Object> bodyParams
    ) {
        Map<String, String> merged = mergeParams(queryParams, bodyParams);
        return paymentService.handleVnpayIpn(merged);
    }

    @RequestMapping(value = {"/momo/ipn", "/momo-ipn"}, method = {RequestMethod.POST, RequestMethod.GET})
    public ResponseEntity<Void> momoIpn(
            @RequestParam Map<String, String> queryParams,
            @RequestBody(required = false) Map<String, Object> bodyParams
    ) {
        Map<String, String> merged = mergeParams(queryParams, bodyParams);
        paymentService.handleMomoIpn(merged);
        return ResponseEntity.noContent().build();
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
