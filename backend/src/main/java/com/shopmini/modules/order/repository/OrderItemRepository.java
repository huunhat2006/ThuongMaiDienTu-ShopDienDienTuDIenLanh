package com.shopmini.modules.order.repository;

import com.shopmini.modules.order.entity.OrderItem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @EntityGraph(attributePaths = {"variant", "variant.product", "variant.product.category", "variant.product.brand"})
    List<OrderItem> findByOrderIdInOrderByIdAsc(Collection<Long> orderIds);

    @EntityGraph(attributePaths = {"variant", "variant.product", "variant.product.category", "variant.product.brand"})
    List<OrderItem> findByOrderIdOrderByIdAsc(Long orderId);

    boolean existsByOrderIdAndVariantProductId(Long orderId, Long productId);
}
