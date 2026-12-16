package com.shopmini.scheduler;

import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.modules.order.statemachine.OrderStateMachine;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderExpirationSchedulerTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderService orderService;

    @Test
    void shouldCancelExpiredPendingPaymentOrdersAndReleaseResources() {
        Order expired = new Order();
        expired.setOrderCode("ORD-2026-9999");
        expired.setOrderStatus(OrderStatus.PENDING_PAYMENT);

        when(orderRepository.findByOrderStatusAndCreatedAtBefore(eq(OrderStatus.PENDING_PAYMENT), any(Instant.class)))
                .thenReturn(List.of(expired));

        OrderExpirationScheduler scheduler = new OrderExpirationScheduler(
                orderRepository,
                orderService,
                new OrderStateMachine(),
                15L
        );

        scheduler.cancelExpiredPendingPaymentOrders();

        assertEquals(OrderStatus.CANCELLED, expired.getOrderStatus());
        verify(orderRepository).save(expired);
        verify(orderService).releaseOrderResources(expired);
    }
}
