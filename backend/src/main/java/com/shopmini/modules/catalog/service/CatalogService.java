package com.shopmini.modules.catalog.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.common.response.PageResponse;
import com.shopmini.modules.catalog.dto.BrandResponse;
import com.shopmini.modules.catalog.dto.CategoryResponse;
import com.shopmini.modules.catalog.dto.ProductDetailResponse;
import com.shopmini.modules.catalog.dto.ProductResponse;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.entity.ProductVariant;
import com.shopmini.modules.catalog.repository.BrandRepository;
import com.shopmini.modules.catalog.repository.CategoryRepository;
import com.shopmini.modules.catalog.repository.ProductRepository;
import com.shopmini.modules.catalog.repository.ProductSearchRepository;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import com.shopmini.modules.review.dto.AiReviewSummaryResponse;
import com.shopmini.modules.review.dto.ReviewResponse;
import com.shopmini.modules.review.entity.ProductReviewSummary;
import com.shopmini.modules.review.repository.ProductReviewSummaryRepository;
import com.shopmini.modules.review.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CatalogService {
    private static final List<String> FILTER_KEYS = List.of(
            "inverter", "power_hp", "power_watts", "capacity_liters", "screen_inch", "gas_type");

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductSearchRepository productSearchRepository;
    private final ReviewRepository reviewRepository;
    private final ProductReviewSummaryRepository summaryRepository;
    private final ProductMapper productMapper;

    public CatalogService(
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            ProductSearchRepository productSearchRepository,
            ReviewRepository reviewRepository,
            ProductReviewSummaryRepository summaryRepository,
            ProductMapper productMapper
    ) {
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.productSearchRepository = productSearchRepository;
        this.reviewRepository = reviewRepository;
        this.summaryRepository = summaryRepository;
        this.productMapper = productMapper;
    }

    public List<CategoryResponse> getActiveCategories() {
        Map<Long, Long> counts = new HashMap<>();
        Map<Long, List<String>> filters = new HashMap<>();
        for (Object[] row : categoryRepository.findStorefrontFacets()) {
            long id = ((Number) row[0]).longValue();
            counts.put(id, ((Number) row[1]).longValue());
            filters.put(id, IntStream.range(0, FILTER_KEYS.size())
                    .filter(i -> ((Number) row[i + 2]).intValue() > 0)
                    .mapToObj(FILTER_KEYS::get).toList());
        }
        return categoryRepository.findByIsActiveTrueOrderByIdAsc().stream()
                .map(c -> new CategoryResponse(
                        c.getId(),
                        c.getName(),
                        c.getSlug(),
                        c.getParentId(),
                        c.isActive(),
                        counts.getOrDefault(c.getId(), 0L),
                        filters.getOrDefault(c.getId(), List.of())
                ))
                .toList();
    }

    public List<BrandResponse> getActiveBrands() {
        return brandRepository.findByIsActiveTrueOrderByIdAsc().stream()
                .map(b -> new BrandResponse(b.getId(), b.getName(), b.getSlug(), b.getLogoUrl(), b.isActive()))
                .toList();
    }

    public PageResponse<ProductResponse> searchProducts(
            String keyword,
            Long categoryId,
            List<Long> brandIds,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean inverter,
            String powerHp,
            String powerWattsRange,
            String capacityRange,
            Integer capacityLiters,
            String screenInch,
            String gasType,
            String sort,
            int page,
            int size
    ) {
        var result = productSearchRepository.searchProductIds(
                keyword, categoryId, brandIds, minPrice, maxPrice,
                inverter, powerHp, powerWattsRange, capacityRange, capacityLiters, screenInch, gasType,
                sort, page, size
        );

        var idPage = result.page();
        var items = hydrateProducts(idPage.items(), result.variantIds());
        return new PageResponse<>(items, idPage.page(), idPage.size(), idPage.totalElements(), idPage.totalPages());
    }

    public ProductDetailResponse getProductDetail(String slug) {
        Product product = productRepository.findBySlugAndIsActiveTrue(slug)
                .filter(p -> p.getBrand().isActive() && p.getCategory().isActive())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));

        Long productId = product.getId();
        List<ProductVariant> variants = variantRepository.findByProductIdOrderByIdAsc(productId);
        Map<Long, double[]> ratingStats = loadRatingStats(List.of(productId));
        Map<Long, Long> soldCounts = loadSoldCounts(List.of(productId));

        double[] stats = ratingStats.getOrDefault(productId, new double[2]);
        ProductResponse productDto = productMapper.toProductResponse(
                product,
                variants,
                stats[0],
                (long) stats[1],
                soldCounts.getOrDefault(productId, 0L)
        );

        List<ReviewResponse> reviews = reviewRepository.findVisibleReviewDetailsByProductId(productId).stream()
                .map(this::mapReviewRow)
                .toList();

        ProductReviewSummary summary = summaryRepository.findByProductId(productId).orElse(null);
        AiReviewSummaryResponse summaryDto = productMapper.toAiSummaryResponse(
                summary,
                product.getName(),
                reviews.size()
        );

        return new ProductDetailResponse(productDto, summaryDto, reviews);
    }

    public List<ProductResponse> hydrateProducts(List<Long> orderedIds) {
        return hydrateProducts(orderedIds, Set.of());
    }

    private List<ProductResponse> hydrateProducts(List<Long> orderedIds, Set<Long> variantIds) {
        if (orderedIds == null || orderedIds.isEmpty()) {
            return Collections.emptyList();
        }
        Map<Long, Product> productMap = productRepository.findByIdIn(orderedIds).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        Map<Long, List<ProductVariant>> variantsByProduct = variantRepository
                .findByProductIdInOrderByIdAsc(orderedIds).stream()
                .filter(v -> variantIds.isEmpty() || variantIds.contains(v.getId()))
                .collect(Collectors.groupingBy(v -> v.getProduct().getId()));

        Map<Long, double[]> ratingStats = loadRatingStats(orderedIds);
        Map<Long, Long> soldCounts = loadSoldCounts(orderedIds);

        return orderedIds.stream()
                .map(productMap::get)
                .filter(Objects::nonNull)
                .map(p -> {
                    double[] stats = ratingStats.getOrDefault(p.getId(), new double[2]);
                    return productMapper.toProductResponse(
                            p,
                            variantsByProduct.getOrDefault(p.getId(), Collections.emptyList()),
                            stats[0],
                            (long) stats[1],
                            soldCounts.getOrDefault(p.getId(), 0L)
                    );
                })
                .toList();
    }

    private Map<Long, double[]> loadRatingStats(List<Long> productIds) {
        Map<Long, double[]> map = new HashMap<>();
        for (Object[] row : reviewRepository.findRatingStatsByProductIds(productIds)) {
            Long pid = ((Number) row[0]).longValue();
            double avg = ((Number) row[1]).doubleValue();
            double cnt = ((Number) row[2]).doubleValue();
            map.put(pid, new double[]{avg, cnt});
        }
        return map;
    }

    private Map<Long, Long> loadSoldCounts(List<Long> productIds) {
        Map<Long, Long> map = new HashMap<>();
        for (Object[] row : productRepository.findSoldCountsByProductIds(productIds)) {
            map.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return map;
    }

    private ReviewResponse mapReviewRow(Object[] row) {
        Long id = ((Number) row[0]).longValue();
        String userName = (String) row[1];
        int rating = ((Number) row[2]).intValue();
        String variantName = (String) row[3];
        String comment = (String) row[4];
        Instant createdAt = row[5] instanceof Timestamp ts ? ts.toInstant() : Instant.now();
        return new ReviewResponse(id, userName, rating, variantName, comment, createdAt);
    }
}
