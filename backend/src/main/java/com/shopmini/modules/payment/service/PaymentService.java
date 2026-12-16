package com.shopmini.modules.payment.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.enums.PaymentMethod;
import com.shopmini.modules.order.enums.PaymentStatus;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.modules.order.statemachine.OrderStateMachine;
import com.shopmini.modules.payment.entity.PaymentTransaction;
import com.shopmini.modules.payment.gateway.PaymentGatewayStrategy;
import com.shopmini.modules.payment.repository.PaymentTransactionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final OrderRepository orderRepository;
    private final PaymentTransactionRepository paymentTxRepository;
    private final OrderService orderService;
    private final OrderStateMachine orderStateMachine;
    private final ObjectMapper objectMapper;
    private final Map<PaymentMethod, PaymentGatewayStrategy> strategies;

    public PaymentService(
            OrderRepository orderRepository,
            PaymentTransactionRepository paymentTxRepository,
            OrderService orderService,
            OrderStateMachine orderStateMachine,
            ObjectMapper objectMapper,
            List<PaymentGatewayStrategy> strategyList
    ) {
        this.orderRepository = orderRepository;
        this.paymentTxRepository = paymentTxRepository;
        this.orderService = orderService;
        this.orderStateMachine = orderStateMachine;
        this.objectMapper = objectMapper;
        this.strategies = new EnumMap<>(PaymentMethod.class);
        strategyList.forEach(s -> this.strategies.put(s.getSupportedMethod(), s));
    }

    @Transactional
    public Map<String, Object> handleVnpayIpn(Map<String, String> payload) {
        PaymentGatewayStrategy strategy = strategies.get(PaymentMethod.VNPAY);
        if (strategy == null || !strategy.verifyIpnSignature(payload)) {
            log.warn("Invalid VNPay IPN signature received for order {}", payload != null ? payload.get("vnp_TxnRef") : null);
            throw new BusinessException(ErrorCode.INVALID_SIGNATURE, "Chữ ký IPN VNPay không hợp lệ");
        }

        String orderCode = payload.get("vnp_TxnRef");
        String responseCode = payload.get("vnp_ResponseCode");
        String transactionNo = payload.get("vnp_TransactionNo");
        BigDecimal paidAmount = parseVnpayAmount(payload.get("vnp_Amount"));
        boolean success = "00".equals(responseCode);

        return processIpnResult(PaymentMethod.VNPAY, orderCode, paidAmount, transactionNo, success, payload);
    }

    @Transactional
    public Map<String, Object> handleMomoIpn(Map<String, String> payload) {
        PaymentGatewayStrategy strategy = strategies.get(PaymentMethod.MOMO);
        if (strategy == null || !strategy.verifyIpnSignature(payload)) {
            log.warn("Invalid MoMo IPN signature received for order {}", payload != null ? payload.get("orderId") : null);
            throw new BusinessException(ErrorCode.INVALID_SIGNATURE, "Chữ ký IPN MoMo không hợp lệ");
        }

        String orderCode = payload.get("orderId");
        String resultCode = payload.get("resultCode");
        String transactionNo = payload.get("transId");
        BigDecimal paidAmount = parseDecimalAmount(payload.get("amount"));
        boolean success = "0".equals(resultCode);

        return processIpnResult(PaymentMethod.MOMO, orderCode, paidAmount, transactionNo, success, payload);
    }

    private Map<String, Object> processIpnResult(
            PaymentMethod gateway,
            String orderCode,
            BigDecimal paidAmount,
            String transactionNo,
            boolean success,
            Map<String, String> rawPayload
    ) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn hàng: " + orderCode));

        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return Map.of(
                    "RspCode", "00",
                    "Message", "Order already confirmed",
                    "orderCode", order.getOrderCode(),
                    "paymentStatus", order.getPaymentStatus().name()
            );
        }

        if (paidAmount == null || paidAmount.compareTo(order.getTotalAmount()) != 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Số tiền giao dịch IPN không khớp tổng đơn hàng");
        }

        PaymentTransaction tx = paymentTxRepository.findTopByOrderIdOrderByIdDesc(order.getId())
                .orElseGet(() -> {
                    PaymentTransaction created = new PaymentTransaction();
                    created.setOrder(order);
                    created.setGateway(gateway.name());
                    created.setAmount(order.getTotalAmount());
                    return created;
                });

        tx.setTransactionNo(transactionNo);
        tx.setRawResponse(serializePayload(rawPayload));

        if (success) {
            if (order.getOrderStatus() != OrderStatus.PENDING_PAYMENT) {
                throw new BusinessException(ErrorCode.INVALID_ORDER_TRANSITION, "Đơn hàng không ở trạng thái chờ thanh toán");
            }
            order.setPaymentStatus(PaymentStatus.PAID);
            order.setOrderStatus(orderStateMachine.transition(order.getOrderStatus(), OrderStatus.CONFIRMED));
            orderRepository.save(order);

            tx.setStatus("SUCCESS");
            tx.setPaidAt(Instant.now());
            paymentTxRepository.save(tx);
        } else {
            tx.setStatus("FAILED");
            paymentTxRepository.save(tx);
            if (order.getOrderStatus() == OrderStatus.PENDING_PAYMENT) {
                order.setOrderStatus(orderStateMachine.transition(order.getOrderStatus(), OrderStatus.CANCELLED));
                orderRepository.save(order);
                orderService.releaseOrderResources(order);
            }
        }

        return Map.of(
                "RspCode", "00",
                "Message", "Confirm Success",
                "orderCode", order.getOrderCode(),
                "orderStatus", order.getOrderStatus().name(),
                "paymentStatus", order.getPaymentStatus().name()
        );
    }

    private BigDecimal parseVnpayAmount(String raw) {
        if (raw == null) {
            return null;
        }
        try {
            return new BigDecimal(raw.trim()).divide(BigDecimal.valueOf(100));
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private BigDecimal parseDecimalAmount(String raw) {
        if (raw == null) {
            return null;
        }
        try {
            return new BigDecimal(raw.trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private String serializePayload(Map<String, String> payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException ex) {
            return payload.toString();
        }
    }
}
