package com.shopmini.modules.catalog.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.common.response.PageResponse;
import com.shopmini.modules.catalog.dto.BrandResponse;
import com.shopmini.modules.catalog.dto.CategoryResponse;
import com.shopmini.modules.catalog.dto.ProductDetailResponse;
import com.shopmini.modules.catalog.dto.ProductResponse;
import com.shopmini.modules.catalog.service.CatalogService;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/categories")
    public ApiResponse<List<CategoryResponse>> getCategories() {
        return ApiResponse.ok(catalogService.getActiveCategories());
    }

    @GetMapping("/brands")
    public ApiResponse<List<BrandResponse>> getBrands() {
        return ApiResponse.ok(catalogService.getActiveBrands());
    }

    @GetMapping("/products")
    public ApiResponse<PageResponse<ProductResponse>> getProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) List<Long> brandIds,
            @RequestParam(name = "brandIds[]", required = false) List<Long> brandIdsBracket,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean inverter,
            @RequestParam(required = false) String powerHp,
            @RequestParam(name = "power_hp", required = false) String powerHpSnake,
            @RequestParam(required = false) String powerWattsRange,
            @RequestParam(required = false) String capacityRange,
            @RequestParam(required = false) Integer capacityLiters,
            @RequestParam(required = false) Integer capacity,
            @RequestParam(required = false) String screenInch,
            @RequestParam(name = "screen_size", required = false) String screenSizeSnake,
            @RequestParam(required = false) String gasType,
            @RequestParam(name = "gas_type", required = false) String gasTypeSnake,
            @RequestParam(defaultValue = "relevant") String sort,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        String effectiveKeyword = StringUtils.hasText(keyword) ? keyword : q;
        List<Long> effectiveBrandIds = mergeBrandIds(brandIds, brandIdsBracket, brandId);
        String effectivePowerHp = StringUtils.hasText(powerHp) ? powerHp : powerHpSnake;
        Integer effectiveCapacity = capacityLiters != null ? capacityLiters : capacity;
        String effectiveScreenInch = StringUtils.hasText(screenInch) ? screenInch : screenSizeSnake;
        String effectiveGasType = StringUtils.hasText(gasType) ? gasType : gasTypeSnake;

        return ApiResponse.ok(catalogService.searchProducts(
                effectiveKeyword,
                categoryId,
                effectiveBrandIds,
                minPrice,
                maxPrice,
                inverter,
                effectivePowerHp,
                powerWattsRange,
                capacityRange,
                effectiveCapacity,
                effectiveScreenInch,
                effectiveGasType,
                sort,
                page,
                size
        ));
    }

    @GetMapping("/products/{slug}")
    public ApiResponse<ProductDetailResponse> getProductDetail(@PathVariable String slug) {
        return ApiResponse.ok(catalogService.getProductDetail(slug));
    }

    private List<Long> mergeBrandIds(List<Long> brandIds, List<Long> brandIdsBracket, Long brandId) {
        List<Long> merged = new ArrayList<>();
        if (brandIds != null) {
            merged.addAll(brandIds);
        }
        if (brandIdsBracket != null) {
            merged.addAll(brandIdsBracket);
        }
        if (brandId != null) {
            merged.add(brandId);
        }
        return merged.stream().distinct().toList();
    }
}
