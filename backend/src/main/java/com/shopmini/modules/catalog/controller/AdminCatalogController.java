package com.shopmini.modules.catalog.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.catalog.dto.AdminProductRequest;
import com.shopmini.modules.catalog.dto.AdminVariantRequest;
import com.shopmini.modules.catalog.dto.BrandRequest;
import com.shopmini.modules.catalog.dto.BrandResponse;
import com.shopmini.modules.catalog.dto.CategoryRequest;
import com.shopmini.modules.catalog.dto.CategoryResponse;
import com.shopmini.modules.catalog.dto.ProductResponse;
import com.shopmini.modules.catalog.dto.ProductStatusRequest;
import com.shopmini.modules.catalog.dto.ProductVariantResponse;
import com.shopmini.modules.catalog.service.AdminCatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCatalogController {

    private final AdminCatalogService adminCatalogService;

    public AdminCatalogController(AdminCatalogService adminCatalogService) {
        this.adminCatalogService = adminCatalogService;
    }

    @GetMapping("/categories")
    public ApiResponse<List<CategoryResponse>> getCategories() {
        return ApiResponse.ok(adminCatalogService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo danh mục thành công", adminCatalogService.createCategory(request)));
    }

    @PutMapping("/categories/{id}")
    public ApiResponse<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return ApiResponse.ok("Cập nhật danh mục thành công", adminCatalogService.updateCategory(id, request));
    }

    @DeleteMapping("/categories/{id}")
    public ApiResponse<Map<String, Boolean>> deleteCategory(@PathVariable Long id) {
        adminCatalogService.deleteCategory(id);
        return ApiResponse.ok("Đã xóa danh mục", Map.of("deleted", true));
    }

    @GetMapping("/brands")
    public ApiResponse<List<BrandResponse>> getBrands() {
        return ApiResponse.ok(adminCatalogService.getAllBrands());
    }

    @PostMapping("/brands")
    public ResponseEntity<ApiResponse<BrandResponse>> createBrand(@Valid @RequestBody BrandRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo thương hiệu thành công", adminCatalogService.createBrand(request)));
    }

    @PutMapping("/brands/{id}")
    public ApiResponse<BrandResponse> updateBrand(
            @PathVariable Long id,
            @Valid @RequestBody BrandRequest request
    ) {
        return ApiResponse.ok("Cập nhật thương hiệu thành công", adminCatalogService.updateBrand(id, request));
    }

    @DeleteMapping("/brands/{id}")
    public ApiResponse<Map<String, Boolean>> deleteBrand(@PathVariable Long id) {
        adminCatalogService.deleteBrand(id);
        return ApiResponse.ok("Đã xóa thương hiệu", Map.of("deleted", true));
    }

    @GetMapping("/products")
    public ApiResponse<List<ProductResponse>> getProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) String status
    ) {
        return ApiResponse.ok(adminCatalogService.getAdminProducts(keyword, categoryId, brandId, status));
    }

    @GetMapping("/products/{id}")
    public ApiResponse<ProductResponse> getProductById(@PathVariable Long id) {
        return ApiResponse.ok(adminCatalogService.getAdminProductById(id));
    }

    @PostMapping("/products")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(@Valid @RequestBody AdminProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo sản phẩm thành công", adminCatalogService.createProduct(request)));
    }

    @PutMapping("/products/{id}")
    public ApiResponse<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody AdminProductRequest request
    ) {
        return ApiResponse.ok("Cập nhật sản phẩm thành công", adminCatalogService.updateProduct(id, request));
    }

    @PatchMapping("/products/{id}/status")
    public ApiResponse<ProductResponse> updateProductStatus(
            @PathVariable Long id,
            @Valid @RequestBody ProductStatusRequest request
    ) {
        return ApiResponse.ok(
                "Cập nhật trạng thái sản phẩm thành công",
                adminCatalogService.updateProductStatus(id, request.status())
        );
    }

    @DeleteMapping("/products/{id}")
    public ApiResponse<Map<String, Boolean>> deleteProduct(@PathVariable Long id) {
        adminCatalogService.deleteProduct(id);
        return ApiResponse.ok("Đã xóa sản phẩm", Map.of("deleted", true));
    }

    @PostMapping("/variants")
    public ResponseEntity<ApiResponse<ProductVariantResponse>> createVariant(
            @Valid @RequestBody AdminVariantRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Thêm biến thể SKU thành công", adminCatalogService.createVariant(request)));
    }

    @PutMapping("/variants/{id}")
    public ApiResponse<ProductVariantResponse> updateVariant(
            @PathVariable Long id,
            @Valid @RequestBody AdminVariantRequest request
    ) {
        return ApiResponse.ok("Cập nhật biến thể SKU thành công", adminCatalogService.updateVariant(id, request));
    }

    @DeleteMapping("/variants/{id}")
    public ApiResponse<Map<String, Boolean>> deleteVariant(@PathVariable Long id) {
        adminCatalogService.deleteVariant(id);
        return ApiResponse.ok("Đã xóa biến thể SKU", Map.of("deleted", true));
    }
}
