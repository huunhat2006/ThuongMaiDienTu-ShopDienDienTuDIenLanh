package com.shopmini.modules.user.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.user.dto.AddressRequest;
import com.shopmini.modules.user.dto.AddressResponse;
import com.shopmini.modules.user.dto.ChangePasswordRequest;
import com.shopmini.modules.user.dto.UpdateProfileRequest;
import com.shopmini.modules.user.dto.UserProfileResponse;
import com.shopmini.modules.user.entity.User;
import com.shopmini.modules.user.entity.UserAddress;
import com.shopmini.modules.user.repository.UserAddressRepository;
import com.shopmini.modules.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class UserService {

    private static final int MAX_ADDRESSES_PER_USER = 5;

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            UserAddressRepository addressRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {
        return toProfileResponse(findUser(userId));
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUser(userId);
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);

        if (StringUtils.hasText(request.newPassword())) {
            applyPasswordChange(user, request.currentPassword(), request.newPassword());
        }

        return toProfileResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = findUser(userId);
        applyPasswordChange(user, request.currentPassword(), request.newPassword());
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByIdAsc(userId).stream()
                .map(this::toAddressResponse)
                .toList();
    }

    @Transactional
    public List<AddressResponse> createAddress(Long userId, AddressRequest request) {
        userRepository.lockUser(userId);
        long count = addressRepository.countByUserId(userId);
        if (count >= MAX_ADDRESSES_PER_USER) {
            throw new BusinessException(
                    ErrorCode.BAD_REQUEST,
                    "Mỗi tài khoản chỉ được lưu tối đa 5 địa chỉ nhận hàng"
            );
        }

        User user = findUser(userId);
        boolean shouldBeDefault = count == 0 || Boolean.TRUE.equals(request.isDefault());
        if (shouldBeDefault) {
            addressRepository.clearDefaultByUserId(userId);
        }

        UserAddress address = new UserAddress();
        address.setUser(user);
        address.setRecipientName(request.recipientName().trim());
        address.setPhone(request.phone().trim());
        address.setAddressDetail(request.addressDetail().trim());
        address.setDefault(shouldBeDefault);
        addressRepository.save(address);

        return getAddresses(userId);
    }

    @Transactional
    public List<AddressResponse> updateAddress(Long userId, Long addressId, AddressRequest request) {
        userRepository.lockUser(userId);
        UserAddress target = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy địa chỉ nhận hàng"));

        boolean wasDefault = target.isDefault();
        boolean requestedDefault = Boolean.TRUE.equals(request.isDefault());

        target.setRecipientName(request.recipientName().trim());
        target.setPhone(request.phone().trim());
        target.setAddressDetail(request.addressDetail().trim());

        if (requestedDefault) {
            addressRepository.clearDefaultByUserId(userId);
            target.setDefault(true);
            addressRepository.save(target);
        } else if (wasDefault) {
            List<UserAddress> all = addressRepository.findByUserIdOrderByIdAsc(userId);
            UserAddress replacement = all.stream()
                    .filter(a -> !a.getId().equals(addressId))
                    .findFirst()
                    .orElse(null);
            if (replacement != null) {
                target.setDefault(false);
                replacement.setDefault(true);
                addressRepository.save(target);
                addressRepository.save(replacement);
            } else {
                target.setDefault(true);
                addressRepository.save(target);
            }
        } else {
            addressRepository.save(target);
        }

        return getAddresses(userId);
    }

    @Transactional
    public List<AddressResponse> setDefaultAddress(Long userId, Long addressId) {
        userRepository.lockUser(userId);
        UserAddress target = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy địa chỉ nhận hàng"));

        addressRepository.clearDefaultByUserId(userId);
        target.setDefault(true);
        addressRepository.save(target);

        return getAddresses(userId);
    }

    @Transactional
    public List<AddressResponse> deleteAddress(Long userId, Long addressId) {
        userRepository.lockUser(userId);
        UserAddress target = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy địa chỉ nhận hàng"));

        boolean wasDefault = target.isDefault();
        addressRepository.delete(target);
        addressRepository.flush();

        if (wasDefault) {
            List<UserAddress> remaining = addressRepository.findByUserIdOrderByIdAsc(userId);
            if (!remaining.isEmpty()) {
                UserAddress first = remaining.get(0);
                first.setDefault(true);
                addressRepository.save(first);
            }
        }

        return getAddresses(userId);
    }

    private void applyPasswordChange(User user, String currentPassword, String newPassword) {
        if (!StringUtils.hasText(currentPassword) || !passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Mật khẩu hiện tại không chính xác");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy người dùng"));
    }

    private UserProfileResponse toProfileResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole().name(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }

    private AddressResponse toAddressResponse(UserAddress address) {
        return new AddressResponse(
                address.getId(),
                address.getRecipientName(),
                address.getPhone(),
                address.getAddressDetail(),
                address.isDefault()
        );
    }
}
