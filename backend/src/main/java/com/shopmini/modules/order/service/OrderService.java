package com.shopmini.modules.order.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.cart.entity.Cart;
import com.shopmini.modules.cart.entity.CartItem;
import com.shopmini.modules.cart.repository.CartItemRepository;
import com.shopmini.modules.cart.repository.CartRepository;
import com.shopmini.modules.cart.service.CartService;
import com.shopmini.modules.catalog.entity.ProductVariant;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import com.shopmini.modules.order.dto.CreateOrderItemRequest;
import com.shopmini.modules.order.dto.CreateOrderRequest;
import com.shopmini.modules.order.dto.CreateOrderResponse;
import com.shopmini.modules.order.dto.OrderItemResponse;
import com.shopmini.modules.order.dto.OrderResponse;
import com.shopmini.modules.order.entity.Order;
import com.shopmini.modules.order.entity.OrderItem;
import com.shopmini.modules.order.enums.OrderStatus;
import com.shopmini.modules.order.enums.PaymentMethod;
import com.shopmini.modules.order.enums.PaymentStatus;
import com.shopmini.modules.order.repository.OrderItemRepository;
import com.shopmini.modules.order.repository.OrderRepository;
import com.shopmini.modules.order.statemachine.OrderStateMachine;
import com.shopmini.modules.payment.entity.PaymentTransaction;
import com.shopmini.modules.payment.gateway.PaymentGatewayStrategy;
import com.shopmini.modules.payment.repository.PaymentTransactionRepository;
import com.shopmini.modules.review.repository.ReviewRepository;
import com.shopmini.modules.user.entity.User;
import com.shopmini.modules.user.entity.UserAddress;
import com.shopmini.modules.user.repository.UserAddressRepository;
import com.shopmini.modules.user.repository.UserRepository;
import com.shopmini.modules.voucher.entity.Voucher;
import com.shopmini.modules.voucher.repository.VoucherRepository;
import com.shopmini.modules.voucher.service.VoucherService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Year;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final CartService cartService;
    private final VoucherRepository voucherRepository;
    private final VoucherService voucherService;
    private final PaymentTransactionRepository paymentTxRepository;
    private final ReviewRepository reviewRepository;
    private final OrderStateMachine orderStateMachine;
    private final Map<PaymentMethod, PaymentGatewayStrategy> gatewayStrategies;

    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductVariantRepository variantRepository,
            UserRepository userRepository,
            UserAddressRepository addressRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            CartService cartService,
            VoucherRepository voucherRepository,
            VoucherService voucherService,
            PaymentTransactionRepository paymentTxRepository,
            ReviewRepository reviewRepository,
            OrderStateMachine orderStateMachine,
            List<PaymentGatewayStrategy> strategies
    ) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.cartService = cartService;
        this.voucherRepository = voucherRepository;
        this.voucherService = voucherService;
        this.paymentTxRepository = paymentTxRepository;
        this.reviewRepository = reviewRepository;
        this.orderStateMachine = orderStateMachine;
        this.gatewayStrategies = new EnumMap<>(PaymentMethod.class);
        strategies.forEach(s -> this.gatewayStrategies.put(s.getSupportedMethod(), s));
    }

    @Transactional
    public CreateOrderResponse createOrder(Long userId, CreateOrderRequest request, String clientIp) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy người dùng"));

        String addressSnapshot = resolveAddressSnapshot(userId, request);
        Map<Long, Integer> requestedQuantities = resolveItemQuantities(userId, request.items());

        List<OrderItem> pendingItems = new ArrayList<>();
        BigDecimal subtotalAmount = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : requestedQuantities.entrySet()) {
            Long variantId = entry.getKey();
            int qty = entry.getValue();

            ProductVariant variant = variantRepository.findWithProductById(variantId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy biến thể SKU"));
            if (request.items() != null && request.items().stream().anyMatch(line ->
                    variantId.equals(line.variantId()) && line.unitPrice() != null
                            && variant.getSalePrice().compareTo(line.unitPrice()) != 0)) {
                throw new BusinessException(ErrorCode.CONFLICT, "Giá đã đổi. Vui lòng kiểm tra lại giỏ hàng.");
            }
            if (!variant.getProduct().isActive() || !variant.getProduct().getCategory().isActive()
                    || !variant.getProduct().getBrand().isActive()) {
                throw new BusinessException(
                        ErrorCode.BAD_REQUEST,
                        "Sản phẩm " + variant.getProduct().getName() + " hiện không khả dụng"
                );
            }

            int updated = variantRepository.deductStockIfAvailable(variantId, qty);
            if (updated == 0) {
                throw new BusinessException(
                        ErrorCode.INSUFFICIENT_STOCK,
                        "SKU " + variant.getSkuCode() + " không đủ tồn kho khả dụng"
                );
            }

            OrderItem oi = new OrderItem();
            oi.setVariant(variant);
            oi.setProductNameSnapshot(variant.getProduct().getName());
            oi.setVariantNameSnapshot(variant.getVariantName());
            oi.setUnitPrice(variant.getSalePrice());
            oi.setQuantity(qty);
            pendingItems.add(oi);

            subtotalAmount = subtotalAmount.add(variant.getSalePrice().multiply(BigDecimal.valueOf(qty)));
        }

        Voucher voucher = null;
        BigDecimal discountAmount = BigDecimal.ZERO;
        if (StringUtils.hasText(request.voucherCode())) {
            voucher = voucherService.findAndValidateForOrder(request.voucherCode(), subtotalAmount);
            int incremented = voucherRepository.incrementUsedCountIfAvailable(voucher.getId());
            if (incremented == 0) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Mã giảm giá đã hết lượt sử dụng");
            }
            discountAmount = voucherService.computeDiscount(voucher, subtotalAmount);
        }

        BigDecimal totalAmount = subtotalAmount.subtract(discountAmount).max(BigDecimal.ZERO);
        PaymentMethod method = request.paymentMethod();
        OrderStatus initialStatus = method == PaymentMethod.COD
                ? OrderStatus.PENDING_CONFIRMATION
                : OrderStatus.PENDING_PAYMENT;

        Order order = new Order();
        order.setOrderCode(generateUniqueOrderCode());
        order.setUser(user);
        order.setVoucher(voucher);
        order.setSubtotalAmount(subtotalAmount);
        order.setDiscountAmount(discountAmount);
        order.setTotalAmount(totalAmount);
        order.setPaymentMethod(method);
        order.setPaymentStatus(PaymentStatus.UNPAID);
        order.setOrderStatus(initialStatus);
        order.setShippingAddressSnapshot(addressSnapshot);

        Order savedOrder = orderRepository.save(order);
        for (OrderItem item : pendingItems) {
            item.setOrder(savedOrder);
        }
        List<OrderItem> savedItems = orderItemRepository.saveAll(pendingItems);

        String paymentUrl = null;
        if (method != PaymentMethod.COD) {
            PaymentTransaction tx = new PaymentTransaction();
            tx.setOrder(savedOrder);
            tx.setGateway(method.name());
            tx.setAmount(totalAmount);
            tx.setStatus("PENDING");
            paymentTxRepository.save(tx);

            PaymentGatewayStrategy strategy = gatewayStrategies.get(method);
            paymentUrl = strategy == null ? null : strategy.createPaymentUrl(savedOrder.getOrderCode(), totalAmount, clientIp);
            if (!StringUtils.hasText(paymentUrl) || !paymentUrl.startsWith("https://")) {
                throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Cổng thanh toán chưa sẵn sàng. Vui lòng chọn COD.");
            }
        }

        cartService.removeOrderedVariants(userId, new ArrayList<>(requestedQuantities.keySet()));

        OrderResponse orderResponse = toOrderResponse(savedOrder, savedItems, Collections.emptySet());
        return new CreateOrderResponse(orderResponse, paymentUrl);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDescIdDesc(userId);
        return hydrateOrders(orders, userId);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderDetail(Long userId, String identifier) {
        Order order = findOrderByIdentifier(identifier, false);
        if (!order.getUser().getId().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Bạn không có quyền xem đơn hàng này");
        }
        return hydrateOrders(List.of(order), userId).get(0);
    }

    @Transactional
    public OrderResponse cancelOrder(Long userId, String identifier) {
        Order order = findOrderByIdentifier(identifier, true);
        if (!order.getUser().getId().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Bạn không có quyền hủy đơn hàng này");
        }
        if (order.getOrderStatus() != OrderStatus.PENDING_PAYMENT
                && order.getOrderStatus() != OrderStatus.PENDING_CONFIRMATION) {
            throw new BusinessException(
                    ErrorCode.INVALID_ORDER_TRANSITION,
                    "Chỉ có thể hủy đơn hàng ở trạng thái Chờ thanh toán hoặc Chờ xác nhận"
            );
        }

        order.setOrderStatus(orderStateMachine.transition(order.getOrderStatus(), OrderStatus.CANCELLED));
        orderRepository.save(order);
        releaseOrderResources(order);
        return hydrateOrders(List.of(order), userId).get(0);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAdminOrders(String status, String keyword) {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDescIdDesc();

        if (StringUtils.hasText(status) && !"ALL".equalsIgnoreCase(status.trim())) {
            OrderStatus targetStatus = parseOrderStatus(status);
            orders = orders.stream().filter(o -> o.getOrderStatus() == targetStatus).toList();
        }
        if (StringUtils.hasText(keyword)) {
            String q = keyword.trim().toLowerCase();
            orders = orders.stream()
                    .filter(o -> o.getOrderCode().toLowerCase().contains(q)
                            || (o.getShippingAddressSnapshot() != null
                                    && o.getShippingAddressSnapshot().toLowerCase().contains(q)))
                    .toList();
        }
        return hydrateOrders(orders, null);
    }

    @Transactional
    public OrderResponse adminUpdateOrderStatus(String identifier, String nextStatusRaw) {
        Order order = findOrderByIdentifier(identifier, true);
        OrderStatus nextStatus = parseOrderStatus(nextStatusRaw);
        if (order.getOrderStatus() == OrderStatus.PENDING_PAYMENT && nextStatus == OrderStatus.CONFIRMED) {
            throw new BusinessException(ErrorCode.INVALID_ORDER_TRANSITION, "Cần IPN hợp lệ để xác nhận thanh toán");
        }
        OrderStatus next = orderStateMachine.transition(order.getOrderStatus(), nextStatus);

        order.setOrderStatus(next);
        if (next == OrderStatus.COMPLETED && order.getPaymentMethod() == PaymentMethod.COD) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }
        orderRepository.save(order);

        if (next == OrderStatus.CANCELLED || next == OrderStatus.RETURNED) {
            releaseOrderResources(order);
        }

        return hydrateOrders(List.of(order), null).get(0);
    }

    @Transactional
    public void releaseOrderResources(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderIdOrderByIdAsc(order.getId());
        for (OrderItem item : items) {
            variantRepository.restoreStock(item.getVariant().getId(), item.getQuantity());
        }
        if (order.getVoucher() != null && order.getOrderStatus() == OrderStatus.CANCELLED) {
            voucherRepository.decrementUsedCount(order.getVoucher().getId());
        }
        List<PaymentTransaction> pendingTxs = paymentTxRepository.findByOrderIdAndStatus(order.getId(), "PENDING");
        for (PaymentTransaction tx : pendingTxs) {
            tx.setStatus("FAILED");
        }
        if (!pendingTxs.isEmpty()) {
            paymentTxRepository.saveAll(pendingTxs);
        }
    }

    public List<OrderResponse> hydrateOrders(List<Order> orders, Long reviewUserId) {
        if (orders.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> orderIds = orders.stream().map(Order::getId).toList();
        Map<Long, List<OrderItem>> itemsByOrder = orderItemRepository.findByOrderIdInOrderByIdAsc(orderIds).stream()
                .collect(Collectors.groupingBy(oi -> oi.getOrder().getId()));

        Map<Long, Set<Long>> reviewedProductsByOrder = new LinkedHashMap<>();
        if (reviewUserId != null) {
            for (Object[] row : reviewRepository.findReviewedPairsByUserIdAndOrderIds(reviewUserId, orderIds)) {
                Long oid = ((Number) row[0]).longValue();
                Long pid = ((Number) row[1]).longValue();
                reviewedProductsByOrder.computeIfAbsent(oid, k -> new HashSet<>()).add(pid);
            }
        }

        return orders.stream()
                .map(o -> toOrderResponse(
                        o,
                        itemsByOrder.getOrDefault(o.getId(), Collections.emptyList()),
                        reviewedProductsByOrder.getOrDefault(o.getId(), Collections.emptySet())
                ))
                .toList();
    }

    private Order findOrderByIdentifier(String identifier, boolean lock) {
        if (!StringUtils.hasText(identifier)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn hàng");
        }
        return (lock ? orderRepository.findLockedByOrderCode(identifier.trim()) : orderRepository.findByOrderCode(identifier.trim()))
                .or(() -> {
                    try {
                        Long id = Long.parseLong(identifier.trim());
                        return lock ? orderRepository.findLockedById(id) : orderRepository.findWithAssociationsById(id);
                    } catch (NumberFormatException ex) {
                        return java.util.Optional.empty();
                    }
                })
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn hàng"));
    }

    private String resolveAddressSnapshot(Long userId, CreateOrderRequest request) {
        if (StringUtils.hasText(request.shippingAddressSnapshot())) {
            return request.shippingAddressSnapshot().trim();
        }
        if (request.addressId() != null) {
            UserAddress addr = addressRepository.findByIdAndUserId(request.addressId(), userId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy địa chỉ nhận hàng"));
            return formatAddressSnapshot(addr);
        }
        return addressRepository.findByUserIdOrderByIdAsc(userId).stream()
                .filter(UserAddress::isDefault)
                .findFirst()
                .map(this::formatAddressSnapshot)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng chọn địa chỉ nhận hàng"));
    }

    private String formatAddressSnapshot(UserAddress addr) {
        return addr.getRecipientName() + " | " + addr.getPhone() + " | " + addr.getAddressDetail();
    }

    private Map<Long, Integer> resolveItemQuantities(Long userId, List<CreateOrderItemRequest> items) {
        Map<Long, Integer> quantities = new java.util.TreeMap<>();
        if (items != null && !items.isEmpty()) {
            for (CreateOrderItemRequest item : items) {
                if (item == null || item.quantity() <= 0 ||
                        item.quantity() > Integer.MAX_VALUE - quantities.getOrDefault(item.variantId(), 0)) {
                    throw new BusinessException(ErrorCode.BAD_REQUEST, "Số lượng SKU không hợp lệ");
                }
                quantities.merge(item.variantId(), item.quantity(), Integer::sum);
            }
            return quantities;
        }
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Giỏ hàng trống"));
        List<CartItem> cartItems = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
        if (cartItems.isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Giỏ hàng trống");
        }
        for (CartItem ci : cartItems) {
            quantities.merge(ci.getVariant().getId(), ci.getQuantity(), Integer::sum);
        }
        return quantities;
    }

    private String generateUniqueOrderCode() {
        String prefix = "ORD-" + Year.now().getValue() + "-";
        for (int i = 0; i < 10; i++) {
            int rand = ThreadLocalRandom.current().nextInt(100000, 999999);
            String candidate = prefix + rand;
            if (orderRepository.findByOrderCode(candidate).isEmpty()) {
                return candidate;
            }
        }
        return prefix + System.currentTimeMillis();
    }

    private OrderStatus parseOrderStatus(String raw) {
        String normalized = raw.trim().toUpperCase();
        if ("PENDING".equals(normalized)) {
            return OrderStatus.PENDING_CONFIRMATION;
        }
        try {
            return OrderStatus.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Trạng thái đơn hàng không hợp lệ: " + raw);
        }
    }

    private OrderResponse toOrderResponse(Order order, List<OrderItem> items, Set<Long> reviewedProductIds) {
        List<OrderItemResponse> itemDtos = items.stream().map(oi -> {
            ProductVariant v = oi.getVariant();
            Long productId = v.getProduct().getId();
            return new OrderItemResponse(
                    oi.getId(),
                    productId,
                    v.getId(),
                    oi.getProductNameSnapshot(),
                    oi.getVariantNameSnapshot(),
                    v.getProduct().getCategory().getId(),
                    v.getProduct().getBrand().getName(),
                    oi.getUnitPrice(),
                    oi.getQuantity(),
                    reviewedProductIds.contains(productId)
            );
        }).toList();

        return new OrderResponse(
                order.getId(),
                order.getOrderCode(),
                order.getCreatedAt(),
                order.getOrderStatus().name(),
                order.getPaymentMethod().name(),
                order.getPaymentStatus().name(),
                order.getSubtotalAmount(),
                order.getDiscountAmount(),
                order.getTotalAmount(),
                order.getVoucher() != null ? order.getVoucher().getCode() : null,
                order.getShippingAddressSnapshot(),
                itemDtos
        );
    }
}
