package com.shopmini.scheduler;

import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.modules.order.statemachine.OrderStateMachine;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class OrderExpirationScheduler {

    private static final Logger log = LoggerFactory.getLogger(OrderExpirationScheduler.class);

    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final OrderStateMachine orderStateMachine;
    private final long holdMinutes;

    public OrderExpirationScheduler(
            OrderRepository orderRepository,
            OrderService orderService,
            OrderStateMachine orderStateMachine,
            @Value("${app.payment.order-hold-minutes:15}") long holdMinutes
    ) {
        this.orderRepository = orderRepository;
        this.orderService = orderService;
        this.orderStateMachine = orderStateMachine;
        this.holdMinutes = holdMinutes;
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void cancelExpiredPendingPaymentOrders() {
        Instant cutoff = Instant.now().minus(holdMinutes, ChronoUnit.MINUTES);
        List<Order> expiredOrders = orderRepository.findByOrderStatusAndCreatedAtBefore(
                OrderStatus.PENDING_PAYMENT,
                cutoff
        );

        for (Order order : expiredOrders) {
            order.setOrderStatus(orderStateMachine.transition(order.getOrderStatus(), OrderStatus.CANCELLED));
            orderRepository.save(order);
            orderService.releaseOrderResources(order);
            log.info("Cancelled expired PENDING_PAYMENT order {}", order.getOrderCode());
        }
    }
}
