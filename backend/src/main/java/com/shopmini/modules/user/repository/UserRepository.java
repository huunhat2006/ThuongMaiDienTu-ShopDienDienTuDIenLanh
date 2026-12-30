package com.shopmini.modules.user.repository;

import com.shopmini.modules.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select u.id from User u where u.id = ?1")
    Long lockUser(Long id);

    boolean existsByEmail(String email);
}
