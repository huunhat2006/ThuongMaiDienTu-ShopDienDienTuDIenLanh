package com.shopmini.modules.order.repository;

import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.enums.OrderStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {"voucher", "user"})
    Optional<Order> findByOrderCode(String orderCode);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Order> findLockedByOrderCode(String orderCode);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Order> findLockedById(Long id);

    @EntityGraph(attributePaths = {"voucher", "user"})
    Optional<Order> findWithAssociationsById(Long id);

    @EntityGraph(attributePaths = {"voucher"})
    List<Order> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<Order> findByOrderStatusAndCreatedAtBefore(OrderStatus status, Instant cutoff);

    @EntityGraph(attributePaths = {"voucher"})
    List<Order> findAllByOrderByCreatedAtDescIdDesc();

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.orderStatus = :status")
    BigDecimal sumTotalAmountByOrderStatus(@Param("status") OrderStatus status);

    long countByOrderStatusIn(Collection<OrderStatus> statuses);

    @EntityGraph(attributePaths = {"voucher"})
    List<Order> findByOrderStatusInOrderByCreatedAtDescIdDesc(Collection<OrderStatus> statuses, Pageable pageable);

    @Query("""
            SELECT DISTINCT o FROM Order o
            JOIN OrderItem oi ON oi.order.id = o.id
            WHERE o.user.id = :userId
              AND o.orderStatus = :status
              AND oi.variant.product.id = :productId
            ORDER BY o.createdAt DESC
            """)
    List<Order> findCompletedOrdersForProduct(
            @Param("userId") Long userId,
            @Param("status") OrderStatus status,
            @Param("productId") Long productId
    );
}
