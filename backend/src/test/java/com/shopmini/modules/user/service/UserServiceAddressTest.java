package com.shopmini.modules.user.service;

import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.user.dto.AddressRequest;
import com.shopmini.modules.user.entity.User;
import com.shopmini.modules.user.repository.UserAddressRepository;
import com.shopmini.modules.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceAddressTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserAddressRepository addressRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void shouldRejectSixthAddressForUser() {
        when(addressRepository.countByUserId(2L)).thenReturn(5L);

        assertThrows(BusinessException.class, () ->
                userService.createAddress(2L, new AddressRequest("An", "0901234567", "123 ABC", false)));
    }
}
