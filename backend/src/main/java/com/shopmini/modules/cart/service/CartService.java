package com.shopmini.modules.cart.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.cart.dto.AddCartItemRequest;
import com.shopmini.modules.cart.dto.CartItemResponse;
import com.shopmini.modules.cart.dto.CartResponse;
import com.shopmini.modules.cart.dto.UpdateCartItemRequest;
import com.shopmini.modules.cart.entity.Cart;
import com.shopmini.modules.cart.entity.CartItem;
import com.shopmini.modules.cart.repository.CartItemRepository;
import com.shopmini.modules.cart.repository.CartRepository;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.entity.ProductVariant;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import com.shopmini.modules.catalog.service.ProductImageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final Map<Long, BigDecimal> addedPriceSnapshot = new ConcurrentHashMap<>();

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductVariantRepository variantRepository
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.variantRepository = variantRepository;
    }

    @Transactional
    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return buildCartResponse(cart.getId());
    }

    @Transactional
    public CartResponse addItem(Long userId, AddCartItemRequest request) {
        ProductVariant variant = variantRepository.findWithProductById(request.variantId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy biến thể SKU"));

        if (!variant.getProduct().isActive()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Sản phẩm hiện không khả dụng");
        }

        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variant.getId())
                .orElse(null);

        int currentQty = item != null ? item.getQuantity() : 0;
        int nextQty = currentQty + request.quantity();
        if (nextQty > variant.getStockQuantity()) {
            throw new BusinessException(
                    ErrorCode.INSUFFICIENT_STOCK,
                    "Tồn kho tối đa chỉ còn " + variant.getStockQuantity() + " sản phẩm"
            );
        }

        if (item == null) {
            item = new CartItem();
            item.setCart(cart);
            item.setVariant(variant);
        }
        item.setQuantity(nextQty);
        CartItem saved = cartItemRepository.save(item);
        addedPriceSnapshot.put(saved.getId(), variant.getSalePrice());

        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);
        return buildCartResponse(cart.getId());
    }

    @Transactional
    public CartResponse updateItemQuantity(Long userId, Long itemId, UpdateCartItemRequest request) {
        CartItem item = cartItemRepository.findByIdAndCartUserId(itemId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Sản phẩm không có trong giỏ hàng"));

        ProductVariant variant = item.getVariant();
        if (!variant.getProduct().isActive()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Sản phẩm hiện đã ngừng kinh doanh");
        }
        if (request.quantity() > variant.getStockQuantity()) {
            throw new BusinessException(
                    ErrorCode.INSUFFICIENT_STOCK,
                    "Số lượng tối đa hiện có là " + variant.getStockQuantity()
            );
        }

        item.setQuantity(request.quantity());
        cartItemRepository.save(item);
        addedPriceSnapshot.put(item.getId(), variant.getSalePrice());

        Cart cart = item.getCart();
        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);
        return buildCartResponse(cart.getId());
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        CartItem item = cartItemRepository.findByIdAndCartUserId(itemId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Sản phẩm không có trong giỏ hàng"));

        Long cartId = item.getCart().getId();
        cartItemRepository.delete(item);
        addedPriceSnapshot.remove(itemId);

        Cart cart = item.getCart();
        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);
        return buildCartResponse(cartId);
    }

    @Transactional
    public void removeOrderedVariants(Long userId, List<Long> variantIds) {
        if (variantIds == null || variantIds.isEmpty()) {
            return;
        }
        cartRepository.findByUserId(userId).ifPresent(cart -> {
            List<CartItem> existing = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
            existing.stream()
                    .filter(ci -> variantIds.contains(ci.getVariant().getId()))
                    .forEach(ci -> addedPriceSnapshot.remove(ci.getId()));
            cartItemRepository.deleteByCartIdAndVariantIdIn(cart.getId(), variantIds);
        });
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            Cart cart = new Cart();
            cart.setUserId(userId);
            cart.setUpdatedAt(Instant.now());
            return cartRepository.save(cart);
        });
    }

    private CartResponse buildCartResponse(Long cartId) {
        List<CartItem> items = cartItemRepository.findByCartIdOrderByIdAsc(cartId);
        List<CartItemResponse> responses = items.stream().map(ci -> {
            ProductVariant v = ci.getVariant();
            Product p = v.getProduct();
            BigDecimal baseline = addedPriceSnapshot.computeIfAbsent(ci.getId(), k -> v.getSalePrice());
            boolean priceChanged = baseline.compareTo(v.getSalePrice()) != 0;
            boolean productHidden = !p.isActive();
            boolean outOfStock = v.getStockQuantity() <= 0;
            boolean exceedsStock = ci.getQuantity() > v.getStockQuantity();

            return new CartItemResponse(
                    ci.getId(),
                    p.getId(),
                    p.getSlug(),
                    p.getName(),
                    p.getBrand().getName(),
                    p.getCategory().getId(),
                    v.getId(),
                    v.getSkuCode(),
                    v.getVariantName(),
                    v.getSalePrice(),
                    v.getOriginalPrice(),
                    v.getStockQuantity(),
                    ci.getQuantity(),
                    ProductImageHelper.buildPrimaryImage(p.getCategory().getId(), p.getBrand().getName(), p.getName()),
                    priceChanged,
                    productHidden,
                    outOfStock,
                    exceedsStock
            );
        }).toList();

        BigDecimal subtotal = responses.stream()
                .filter(i -> !i.productHidden() && !i.outOfStock())
                .map(i -> i.unitPrice().multiply(BigDecimal.valueOf(i.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalItems = responses.stream().mapToInt(CartItemResponse::quantity).sum();
        return new CartResponse(responses, subtotal, totalItems);
    }
}
