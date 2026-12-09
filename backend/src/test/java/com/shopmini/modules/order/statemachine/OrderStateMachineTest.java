package com.shopmini.modules.order.statemachine;

import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.order.enums.OrderStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OrderStateMachineTest {

    private final OrderStateMachine stateMachine = new OrderStateMachine();

    @Test
    void shouldAllowValidForwardTransitions() {
        assertEquals(OrderStatus.CONFIRMED, stateMachine.transition(OrderStatus.PENDING_PAYMENT, OrderStatus.CONFIRMED));
        assertEquals(OrderStatus.SHIPPING, stateMachine.transition(OrderStatus.CONFIRMED, OrderStatus.SHIPPING));
        assertEquals(OrderStatus.COMPLETED, stateMachine.transition(OrderStatus.SHIPPING, OrderStatus.COMPLETED));
    }

    @Test
    void shouldRejectBackwardOrTerminalTransitions() {
        assertThrows(BusinessException.class, () -> stateMachine.transition(OrderStatus.COMPLETED, OrderStatus.CANCELLED));
        assertThrows(BusinessException.class, () -> stateMachine.transition(OrderStatus.CANCELLED, OrderStatus.CONFIRMED));
    }
}
