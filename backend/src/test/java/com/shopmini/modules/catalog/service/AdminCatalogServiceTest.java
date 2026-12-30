package com.shopmini.modules.catalog.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.catalog.dto.AdminProductRequest;
import com.shopmini.modules.catalog.dto.AdminVariantRequest;
import com.shopmini.modules.catalog.entity.Brand;
import com.shopmini.modules.catalog.entity.Category;
import com.shopmini.modules.catalog.repository.BrandRepository;
import com.shopmini.modules.catalog.repository.CategoryRepository;
import com.shopmini.modules.catalog.repository.ProductRepository;
import com.shopmini.modules.catalog.repository.ProductSearchRepository;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminCatalogServiceTest {

    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private BrandRepository brandRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductVariantRepository variantRepository;
    @Mock
    private ProductSearchRepository productSearchRepository;
    @Mock
    private CatalogService catalogService;

    private AdminCatalogService adminCatalogService;

    @BeforeEach
    void setUp() {
        adminCatalogService = new AdminCatalogService(
                categoryRepository,
                brandRepository,
                productRepository,
                variantRepository,
                productSearchRepository,
                catalogService,
                new ProductMapper(new ObjectMapper())
        );
    }

    @Test
    void shouldRejectHardDeleteCategoryWithLinkedProducts() {
        Category cat = new Category();
        cat.setName("Điều hòa");
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productRepository.countByCategoryId(1L)).thenReturn(5L);

        BusinessException ex = assertThrows(BusinessException.class, () -> adminCatalogService.deleteCategory(1L));
        assertEquals(ErrorCode.BAD_REQUEST, ex.getErrorCode());
    }

    @Test
    void shouldRejectVariantWithSalePriceExceedingOriginalPrice() {
        Category cat = new Category();
        cat.setName("Tủ lạnh");
        Brand brand = new Brand();
        brand.setName("Samsung");

        when(categoryRepository.findById(2L)).thenReturn(Optional.of(cat));
        when(brandRepository.findById(3L)).thenReturn(Optional.of(brand));
        when(productRepository.existsBySlug("tu-lanh-test")).thenReturn(false);

        AdminVariantRequest badVariant = new AdminVariantRequest(
                null,
                null,
                "SKU-BAD-1",
                "300L",
                Map.of("capacity_liters", 300),
                new BigDecimal("8000000"),
                new BigDecimal("9500000"),
                5
        );
        AdminProductRequest request = new AdminProductRequest(
                "Tủ lạnh Test",
                "tu-lanh-test",
                2L,
                3L,
                "ACTIVE",
                24,
                null,
                null,
                null,
                Map.of("inverter", true),
                null, null, null, null,
                List.of(badVariant)
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> adminCatalogService.createProduct(request));
        assertEquals(ErrorCode.BAD_REQUEST, ex.getErrorCode());
    }
}
