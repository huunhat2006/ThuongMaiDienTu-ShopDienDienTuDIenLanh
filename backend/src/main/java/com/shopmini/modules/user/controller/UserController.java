package com.shopmini.modules.user.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.user.dto.AddressRequest;
import com.shopmini.modules.user.dto.AddressResponse;
import com.shopmini.modules.user.dto.ChangePasswordRequest;
import com.shopmini.modules.user.dto.UpdateProfileRequest;
import com.shopmini.modules.user.dto.UserProfileResponse;
import com.shopmini.modules.user.service.UserService;
import com.shopmini.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping({"/me", "/profile"})
    public ApiResponse<UserProfileResponse> getProfile() {
        return ApiResponse.ok(userService.getProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping({"/me", "/profile"})
    public ApiResponse<UserProfileResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.ok(
                "Cập nhật hồ sơ thành công",
                userService.updateProfile(SecurityUtils.getCurrentUserId(), request)
        );
    }

    @PutMapping({"/me/password", "/profile/password"})
    public ApiResponse<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(SecurityUtils.getCurrentUserId(), request);
        return ApiResponse.ok("Đổi mật khẩu thành công", null);
    }

    @GetMapping({"/me/addresses", "/addresses"})
    public ApiResponse<List<AddressResponse>> getAddresses() {
        return ApiResponse.ok(userService.getAddresses(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping({"/me/addresses", "/addresses"})
    public ApiResponse<List<AddressResponse>> createAddress(@Valid @RequestBody AddressRequest request) {
        return ApiResponse.ok(
                "Thêm địa chỉ thành công",
                userService.createAddress(SecurityUtils.getCurrentUserId(), request)
        );
    }

    @PutMapping({"/me/addresses/{id}", "/addresses/{id}"})
    public ApiResponse<List<AddressResponse>> updateAddress(
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request
    ) {
        return ApiResponse.ok(
                "Cập nhật địa chỉ thành công",
                userService.updateAddress(SecurityUtils.getCurrentUserId(), id, request)
        );
    }

    @RequestMapping(value = {"/me/addresses/{id}/default", "/addresses/{id}/default"}, method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ApiResponse<List<AddressResponse>> setDefaultAddress(@PathVariable Long id) {
        return ApiResponse.ok(
                "Đã đặt địa chỉ mặc định",
                userService.setDefaultAddress(SecurityUtils.getCurrentUserId(), id)
        );
    }

    @DeleteMapping({"/me/addresses/{id}", "/addresses/{id}"})
    public ApiResponse<List<AddressResponse>> deleteAddress(@PathVariable Long id) {
        return ApiResponse.ok(
                "Đã xóa địa chỉ",
                userService.deleteAddress(SecurityUtils.getCurrentUserId(), id)
        );
    }
}
