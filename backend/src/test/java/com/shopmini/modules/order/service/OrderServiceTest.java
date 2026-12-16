package com.shopmini.modules.order.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.cart.repository.CartItemRepository;
import com.shopmini.modules.cart.repository.CartRepository;
import com.shopmini.modules.cart.service.CartService;
import com.shopmini.modules.catalog.entity.Brand;
import com.shopmini.modules.catalog.entity.Category;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.entity.ProductVariant;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import com.shopmini.modules.order.dto.CreateOrderItemRequest;
import com.shopmini.modules.order.dto.CreateOrderRequest;
import com.shopmini.modules.order.dto.CreateOrderResponse;
import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.enums.PaymentMethod;
import com.shopmini.modules.order.repository.OrderItemRepository;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.statemachine.OrderStateMachine;
import com.shopmini.modules.payment.gateway.PaymentGatewayStrategy;
import com.shopmini.modules.payment.repository.PaymentTransactionRepository;
import com.shopmini.modules.review.repository.ReviewRepository;
import com.shopmini.modules.user.entity.User;
import com.shopmini.modules.user.repository.UserAddressRepository;
import com.shopmini.modules.user.repository.UserRepository;
import com.shopmini.modules.voucher.repository.VoucherRepository;
import com.shopmini.modules.voucher.service.VoucherService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private OrderItemRepository orderItemRepository;
    @Mock private ProductVariantRepository variantRepository;
    @Mock private UserRepository userRepository;
    @Mock private UserAddressRepository addressRepository;
    @Mock private CartRepository cartRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private CartService cartService;
    @Mock private VoucherRepository voucherRepository;
    @Mock private VoucherService voucherService;
    @Mock private PaymentTransactionRepository paymentTxRepository;
    @Mock private ReviewRepository reviewRepository;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        PaymentGatewayStrategy mockVnpay = new PaymentGatewayStrategy() {
            @Override
            public PaymentMethod getSupportedMethod() {
                return PaymentMethod.VNPAY;
            }

            @Override
            public String createPaymentUrl(String orderCode, BigDecimal amount, String clientIp) {
                return "https://sandbox.vnpayment.vn/mock?ref=" + orderCode;
            }

            @Override
            public boolean verifyIpnSignature(java.util.Map<String, String> payload) {
                return true;
            }
        };

        orderService = new OrderService(
                orderRepository, orderItemRepository, variantRepository,
                userRepository, addressRepository, cartRepository, cartItemRepository,
                cartService, voucherRepository, voucherService, paymentTxRepository,
                reviewRepository, new OrderStateMachine(), List.of(mockVnpay)
        );
    }

    @Test
    void shouldCreatePendingPaymentOrderForVnpayAndReturnPaymentUrl() {
        User user = new User();
        user.setEmail("khach1@shopmini.vn");
        ProductVariant variant = buildVariant(1L, "SKU-1", "10000000");

        when(userRepository.findById(2L)).thenReturn(Optional.of(user));
        when(variantRepository.findWithProductById(1L)).thenReturn(Optional.of(variant));
        when(variantRepository.deductStockIfAvailable(1L, 1)).thenReturn(1);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
        when(orderItemRepository.saveAll(any())).thenAnswer(inv -> inv.getArgument(0));
        when(paymentTxRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        CreateOrderRequest req = new CreateOrderRequest(
                "An | 0902000002 | Hà Nội",
                null,
                List.of(new CreateOrderItemRequest(1L, 1)),
                null,
                PaymentMethod.VNPAY
        );

        CreateOrderResponse res = orderService.createOrder(2L, req, "127.0.0.1");

        assertEquals(OrderStatus.PENDING_PAYMENT.name(), res.order().orderStatus());
        assertNotNull(res.paymentUrl());
        assertTrue(res.paymentUrl().startsWith("https://sandbox.vnpayment.vn/"));
    }

    @Test
    void shouldThrowInsufficientStockWhenDeductFails() {
        User user = new User();
        ProductVariant variant = buildVariant(1L, "SKU-1", "10000000");

        when(userRepository.findById(2L)).thenReturn(Optional.of(user));
        when(variantRepository.findWithProductById(1L)).thenReturn(Optional.of(variant));
        when(variantRepository.deductStockIfAvailable(1L, 2)).thenReturn(0);

        CreateOrderRequest req = new CreateOrderRequest(
                "An | 0902000002 | Hà Nội",
                null,
                List.of(new CreateOrderItemRequest(1L, 2)),
                null,
                PaymentMethod.COD
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> orderService.createOrder(2L, req, "127.0.0.1"));
        assertEquals(ErrorCode.INSUFFICIENT_STOCK, ex.getErrorCode());
    }

    private ProductVariant buildVariant(Long id, String sku, String price) {
        Category cat = new Category();
        ReflectionTestUtils.setField(cat, "id", 1L);
        cat.setName("Điều hòa");
        Brand brand = new Brand();
        ReflectionTestUtils.setField(brand, "id", 1L);
        brand.setName("Daikin");
        Product p = new Product();
        ReflectionTestUtils.setField(p, "id", 1L);
        p.setCategory(cat);
        p.setBrand(brand);
        p.setName("Điều hòa Daikin");
        p.setActive(true);

        ProductVariant v = new ProductVariant();
        ReflectionTestUtils.setField(v, "id", id);
        v.setProduct(p);
        v.setSkuCode(sku);
        v.setVariantName("1.0 HP");
        v.setOriginalPrice(new BigDecimal(price));
        v.setSalePrice(new BigDecimal(price));
        v.setStockQuantity(5);
        return v;
    }
}
