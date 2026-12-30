package com.shopmini.modules.catalog.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.common.util.HtmlSanitizerUtils;
import com.shopmini.common.util.SlugUtils;
import com.shopmini.modules.catalog.dto.AdminProductRequest;
import com.shopmini.modules.catalog.dto.AdminVariantRequest;
import com.shopmini.modules.catalog.dto.BrandRequest;
import com.shopmini.modules.catalog.dto.BrandResponse;
import com.shopmini.modules.catalog.dto.CategoryRequest;
import com.shopmini.modules.catalog.dto.CategoryResponse;
import com.shopmini.modules.catalog.dto.ProductResponse;
import com.shopmini.modules.catalog.dto.ProductVariantResponse;
import com.shopmini.modules.catalog.entity.Brand;
import com.shopmini.modules.catalog.entity.Category;
import com.shopmini.modules.catalog.entity.Product;
import com.shopmini.modules.catalog.entity.ProductVariant;
import com.shopmini.modules.catalog.repository.BrandRepository;
import com.shopmini.modules.catalog.repository.CategoryRepository;
import com.shopmini.modules.catalog.repository.ProductRepository;
import com.shopmini.modules.catalog.repository.ProductSearchRepository;
import com.shopmini.modules.catalog.repository.ProductVariantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminCatalogService {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductSearchRepository productSearchRepository;
    private final CatalogService catalogService;
    private final ProductMapper productMapper;

    public AdminCatalogService(
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            ProductSearchRepository productSearchRepository,
            CatalogService catalogService,
            ProductMapper productMapper
    ) {
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.productSearchRepository = productSearchRepository;
        this.catalogService = catalogService;
        this.productMapper = productMapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : categoryRepository.countActiveProductsByCategory()) {
            counts.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return categoryRepository.findAllByOrderByIdAsc().stream()
                .map(c -> new CategoryResponse(
                        c.getId(),
                        c.getName(),
                        c.getSlug(),
                        c.getParentId(),
                        c.isActive(),
                        counts.getOrDefault(c.getId(), 0L)
                ))
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        if (!StringUtils.hasText(request.name())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Tên danh mục không được để trống");
        }
        String name = request.name().trim();
        String slug = resolveSlug(request.slug(), name);
        if (categoryRepository.existsBySlug(slug)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Slug danh mục đã tồn tại");
        }

        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setParentId(request.parentId());
        category.setActive(request.isActive() == null || request.isActive());

        Category saved = categoryRepository.save(category);
        return new CategoryResponse(saved.getId(), saved.getName(), saved.getSlug(), saved.getParentId(), saved.isActive(), 0L);
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy danh mục"));

        if (request.name() != null) {
            if (!StringUtils.hasText(request.name())) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Tên danh mục không được để trống");
            }
            category.setName(request.name().trim());
        }
        if (StringUtils.hasText(request.slug()) || request.name() != null) {
            String slug = resolveSlug(request.slug(), category.getName());
            if (categoryRepository.existsBySlugAndIdNot(slug, id)) {
                throw new BusinessException(ErrorCode.CONFLICT, "Slug danh mục đã tồn tại");
            }
            category.setSlug(slug);
        }
        if (request.parentId() != null) {
            if (request.parentId().equals(id)) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Danh mục cha không hợp lệ");
            }
            category.setParentId(request.parentId());
        }
        if (request.isActive() != null) {
            category.setActive(request.isActive());
        }

        Category saved = categoryRepository.save(category);
        long count = productRepository.countByCategoryId(id);
        return new CategoryResponse(saved.getId(), saved.getName(), saved.getSlug(), saved.getParentId(), saved.isActive(), count);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy danh mục"));

        long linkedProducts = productRepository.countByCategoryId(id);
        if (linkedProducts > 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Không thể xóa danh mục đang có " + linkedProducts + " sản phẩm liên kết. Vui lòng chuyển sang trạng thái Ẩn."
            );
        }
        if (categoryRepository.countByParentId(id) > 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Không thể xóa danh mục đang chứa danh mục con."
            );
        }
        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public List<BrandResponse> getAllBrands() {
        return brandRepository.findAllByOrderByIdAsc().stream()
                .map(b -> new BrandResponse(b.getId(), b.getName(), b.getSlug(), b.getLogoUrl(), b.isActive()))
                .toList();
    }

    @Transactional
    public BrandResponse createBrand(BrandRequest request) {
        if (!StringUtils.hasText(request.name())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Tên thương hiệu không được để trống");
        }
        String name = request.name().trim();
        String slug = resolveSlug(request.slug(), name);
        if (brandRepository.existsBySlug(slug)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Slug thương hiệu đã tồn tại");
        }

        Brand brand = new Brand();
        brand.setName(name);
        brand.setSlug(slug);
        brand.setLogoUrl(StringUtils.hasText(request.logoUrl()) ? request.logoUrl().trim() : "/images/brands/" + slug + ".png");
        brand.setActive(request.isActive() == null || request.isActive());

        Brand saved = brandRepository.save(brand);
        return new BrandResponse(saved.getId(), saved.getName(), saved.getSlug(), saved.getLogoUrl(), saved.isActive());
    }

    @Transactional
    public BrandResponse updateBrand(Long id, BrandRequest request) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy thương hiệu"));

        if (request.name() != null) {
            if (!StringUtils.hasText(request.name())) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Tên thương hiệu không được để trống");
            }
            brand.setName(request.name().trim());
        }
        if (StringUtils.hasText(request.slug()) || request.name() != null) {
            String slug = resolveSlug(request.slug(), brand.getName());
            if (brandRepository.existsBySlugAndIdNot(slug, id)) {
                throw new BusinessException(ErrorCode.CONFLICT, "Slug thương hiệu đã tồn tại");
            }
            brand.setSlug(slug);
        }
        if (request.logoUrl() != null) {
            brand.setLogoUrl(request.logoUrl().trim());
        }
        if (request.isActive() != null) {
            brand.setActive(request.isActive());
        }

        Brand saved = brandRepository.save(brand);
        return new BrandResponse(saved.getId(), saved.getName(), saved.getSlug(), saved.getLogoUrl(), saved.isActive());
    }

    @Transactional
    public void deleteBrand(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy thương hiệu"));

        long linkedProducts = productRepository.countByBrandId(id);
        if (linkedProducts > 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Không thể xóa thương hiệu đang có " + linkedProducts + " sản phẩm liên kết. Vui lòng chuyển sang trạng thái Ẩn."
            );
        }
        brandRepository.delete(brand);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAdminProducts(String keyword, Long categoryId, Long brandId, String status) {
        List<Long> ids = productSearchRepository.findAdminProductIds(keyword, categoryId, brandId, status);
        return catalogService.hydrateProducts(ids);
    }

    @Transactional(readOnly = true)
    public ProductResponse getAdminProductById(Long id) {
        productRepository.findWithAssociationsById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));
        return catalogService.hydrateProducts(List.of(id)).get(0);
    }

    @Transactional
    public ProductResponse createProduct(AdminProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy danh mục"));
        Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy thương hiệu"));

        String name = request.name().trim();
        String slug = resolveSlug(request.slug(), name);
        if (productRepository.existsBySlug(slug)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Slug sản phẩm đã tồn tại");
        }

        Product product = new Product();
        applyProductFields(product, category, brand, request, slug);
        Product saved = productRepository.save(product);

        if (request.variants() != null && !request.variants().isEmpty()) {
            syncProductVariants(saved, request.variants(), false);
        }

        return getAdminProductById(saved.getId());
    }

    @Transactional
    public ProductResponse updateProduct(Long id, AdminProductRequest request) {
        Product product = productRepository.findWithAssociationsById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy danh mục"));
        Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy thương hiệu"));

        String name = request.name().trim();
        String slug = resolveSlug(request.slug(), name);
        if (productRepository.existsBySlugAndIdNot(slug, id)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Slug sản phẩm đã tồn tại");
        }

        applyProductFields(product, category, brand, request, slug);
        Product saved = productRepository.save(product);

        if (request.variants() != null) {
            syncProductVariants(saved, request.variants(), true);
        }

        return getAdminProductById(saved.getId());
    }

    @Transactional
    public ProductResponse updateProductStatus(Long id, String status) {
        Product product = productRepository.findWithAssociationsById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));
        product.setActive("ACTIVE".equalsIgnoreCase(status));
        var content = new java.util.LinkedHashMap<>(productMapper.parseMap(product.getContentJson()));
        content.put("draft", "DRAFT".equalsIgnoreCase(status));
        product.setContentJson(productMapper.writeJson(content, "{}"));
        productRepository.save(product);
        return getAdminProductById(id);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));
        List<ProductVariant> variants = variantRepository.findByProductIdOrderByIdAsc(id);
        for (ProductVariant v : variants) {
            if (variantRepository.countOrderItemsByVariantId(v.getId()) > 0) {
                throw new BusinessException(
                        ErrorCode.BAD_REQUEST,
                        "Không thể xóa sản phẩm đã phát sinh đơn hàng. Vui lòng chuyển sang trạng thái Ẩn."
                );
            }
        }
        productRepository.delete(product);
    }

    @Transactional
    public ProductVariantResponse createVariant(AdminVariantRequest request) {
        if (request.productId() == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "productId không được để trống");
        }
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy sản phẩm"));

        validateVariantBusinessRules(request);
        String sku = request.skuCode().trim().toUpperCase();
        if (variantRepository.existsBySkuCodeIgnoreCase(sku)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Mã SKU " + sku + " đã tồn tại trong hệ thống");
        }

        ProductVariant variant = new ProductVariant();
        variant.setProduct(product);
        applyVariantFields(variant, request, sku);
        return productMapper.toVariantResponse(variantRepository.save(variant));
    }

    @Transactional
    public ProductVariantResponse updateVariant(Long variantId, AdminVariantRequest request) {
        ProductVariant variant = variantRepository.findWithProductById(variantId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy biến thể SKU"));

        validateVariantBusinessRules(request);
        String sku = request.skuCode().trim().toUpperCase();
        if (variantRepository.existsBySkuCodeIgnoreCaseAndIdNot(sku, variantId)) {
            throw new BusinessException(ErrorCode.CONFLICT, "Mã SKU " + sku + " đã tồn tại trong hệ thống");
        }

        applyVariantFields(variant, request, sku);
        return productMapper.toVariantResponse(variantRepository.save(variant));
    }

    @Transactional
    public void deleteVariant(Long variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy biến thể SKU"));
        if (variantRepository.countOrderItemsByVariantId(variantId) > 0
                || variantRepository.countCartItemsByVariantId(variantId) > 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Không thể xóa SKU đang tồn tại trong giỏ hàng hoặc đơn hàng"
            );
        }
        variantRepository.delete(variant);
    }

    private void applyProductFields(
            Product product,
            Category category,
            Brand brand,
            AdminProductRequest request,
            String slug
    ) {
        product.setCategory(category);
        product.setBrand(brand);
        product.setName(request.name().trim());
        product.setSlug(slug);
        product.setTitleSeo(request.titleSeo());
        product.setShortDescription(request.shortDescription());
        product.setDetailedDescription(
                request.detailedDescription() != null
                        ? HtmlSanitizerUtils.sanitizeProductHtml(request.detailedDescription())
                        : null
        );
        product.setWarrantyMonths(request.warrantyMonths() != null ? request.warrantyMonths() : 12);
        product.setSpecsJson(productMapper.writeJson(request.specs(), "{}"));
        var content = new java.util.LinkedHashMap<>(productMapper.parseMap(product.getContentJson()));
        if (request.images() != null) {
            if (request.images().stream().anyMatch(url -> url == null || !url.matches("https?://[^\\s]+|/(?!/)[^\\s]+"))) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "URL ảnh sản phẩm không hợp lệ");
            }
            content.put("images", request.images());
        }
        if (request.highlights() != null) content.put("highlights", request.highlights());
        if (request.suggestedTags() != null) content.put("suggestedTags", request.suggestedTags());
        if (request.targetAudience() != null) content.put("targetAudience", request.targetAudience());
        if (request.status() != null) content.put("draft", "DRAFT".equals(request.status()));
        product.setContentJson(productMapper.writeJson(content, "{}"));
        if (StringUtils.hasText(request.status())) {
            product.setActive("ACTIVE".equalsIgnoreCase(request.status().trim()));
        }
    }

    private void syncProductVariants(Product product, List<AdminVariantRequest> requests, boolean isUpdate) {
        Set<String> seenSkus = new HashSet<>();
        for (AdminVariantRequest req : requests) {
            validateVariantBusinessRules(req);
            String normalizedSku = req.skuCode().trim().toUpperCase();
            if (!seenSkus.add(normalizedSku)) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Danh sách biến thể chứa mã SKU trùng lặp: " + normalizedSku);
            }
        }

        Map<Long, ProductVariant> existingById = isUpdate
                ? variantRepository.findByProductIdOrderByIdAsc(product.getId()).stream()
                        .collect(Collectors.toMap(ProductVariant::getId, Function.identity()))
                : Map.of();

        Set<Long> retainedIds = new HashSet<>();

        for (AdminVariantRequest req : requests) {
            String normalizedSku = req.skuCode().trim().toUpperCase();
            ProductVariant target = (req.id() != null && existingById.containsKey(req.id()))
                    ? existingById.get(req.id())
                    : null;

            if (target == null) {
                if (variantRepository.existsBySkuCodeIgnoreCase(normalizedSku)) {
                    throw new BusinessException(ErrorCode.CONFLICT, "Mã SKU " + normalizedSku + " đã tồn tại trong hệ thống");
                }
                target = new ProductVariant();
                target.setProduct(product);
            } else {
                if (variantRepository.existsBySkuCodeIgnoreCaseAndIdNot(normalizedSku, target.getId())) {
                    throw new BusinessException(ErrorCode.CONFLICT, "Mã SKU " + normalizedSku + " đã tồn tại trong hệ thống");
                }
                retainedIds.add(target.getId());
            }

            applyVariantFields(target, req, normalizedSku);
            ProductVariant saved = variantRepository.save(target);
            retainedIds.add(saved.getId());
        }

        if (isUpdate) {
            for (ProductVariant existing : existingById.values()) {
                if (!retainedIds.contains(existing.getId())) {
                    if (variantRepository.countOrderItemsByVariantId(existing.getId()) > 0
                            || variantRepository.countCartItemsByVariantId(existing.getId()) > 0) {
                        throw new BusinessException(
                                ErrorCode.BAD_REQUEST,
                                "Không thể xóa SKU " + existing.getSkuCode() + " vì đã có giỏ hàng hoặc đơn hàng liên kết"
                        );
                    }
                    variantRepository.delete(existing);
                }
            }
        }
    }

    private void validateVariantBusinessRules(AdminVariantRequest req) {
        if (req.originalPrice().compareTo(BigDecimal.ZERO) < 0 || req.salePrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Giá sản phẩm không được âm");
        }
        if (req.salePrice().compareTo(req.originalPrice()) > 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "SKU " + req.skuCode() + ": Giá khuyến mãi phải nhỏ hơn hoặc bằng giá gốc"
            );
        }
        if (req.stockQuantity() < 0) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "SKU " + req.skuCode() + ": Tồn kho không được âm"
            );
        }
    }

    private void applyVariantFields(ProductVariant variant, AdminVariantRequest req, String normalizedSku) {
        variant.setSkuCode(normalizedSku);
        variant.setVariantName(req.variantName().trim());
        variant.setAttributesJson(productMapper.writeJson(req.attributes(), "{}"));
        variant.setOriginalPrice(req.originalPrice());
        variant.setSalePrice(req.salePrice());
        variant.setStockQuantity(req.stockQuantity());
    }

    private String resolveSlug(String requestedSlug, String fallbackName) {
        String raw = StringUtils.hasText(requestedSlug) ? requestedSlug : fallbackName;
        String slug = SlugUtils.toSlug(raw);
        if (!StringUtils.hasText(slug)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Không thể tạo slug hợp lệ");
        }
        return slug;
    }
}
