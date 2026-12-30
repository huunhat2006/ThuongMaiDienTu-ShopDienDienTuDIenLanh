package com.shopmini.modules.payment.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.common.util.HmacUtils;
import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.enums.PaymentMethod;
import com.shopmini.modules.order.enums.PaymentStatus;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.modules.order.statemachine.OrderStateMachine;
import com.shopmini.modules.payment.gateway.VnpayGatewayStrategy;
import com.shopmini.modules.payment.repository.PaymentTransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    private static final String TEST_SECRET = "test_vnpay_secret_key_for_unit_test";

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private PaymentTransactionRepository paymentTxRepository;
    @Mock
    private OrderService orderService;

    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        VnpayGatewayStrategy vnpay = new VnpayGatewayStrategy(
                "TESTTMN",
                TEST_SECRET,
                "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
                "http://localhost:5173/payment/vnpay-return"
        );
        paymentService = new PaymentService(
                orderRepository,
                paymentTxRepository,
                orderService,
                new OrderStateMachine(),
                new ObjectMapper(),
                List.of(vnpay)
        );
    }

    @Test
    void shouldRejectInvalidVnpaySignature() {
        Map<String, String> payload = Map.of(
                "vnp_TxnRef", "ORD-2026-1001",
                "vnp_Amount", "1000000000",
                "vnp_ResponseCode", "00",
                "vnp_SecureHash", "tampered_signature"
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> paymentService.handleVnpayIpn(payload));
        assertEquals(ErrorCode.INVALID_SIGNATURE, ex.getErrorCode());
    }

    @Test
    void shouldBeIdempotentWhenOrderAlreadyPaid() {
        Order order = new Order();
        order.setOrderCode("ORD-2026-1002");
        order.setTotalAmount(new BigDecimal("10000000"));
        order.setPaymentMethod(PaymentMethod.VNPAY);
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setOrderStatus(OrderStatus.CONFIRMED);

        when(orderRepository.findLockedByOrderCode("ORD-2026-1002")).thenReturn(Optional.of(order));

        TreeMap<String, String> signed = new TreeMap<>();
        signed.put("vnp_Amount", "1000000000");
        signed.put("vnp_ResponseCode", "00");
        signed.put("vnp_TransactionNo", "1442233");
        signed.put("vnp_TxnRef", "ORD-2026-1002");
        String query = signed.entrySet().stream()
                .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8) + "="
                        + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));
        signed.put("vnp_SecureHash", HmacUtils.hmacSha512Hex(TEST_SECRET, query));

        Map<String, Object> result = paymentService.handleVnpayIpn(signed);
        assertEquals("00", result.get("RspCode"));
        verify(orderRepository, never()).save(any());
    }
}
