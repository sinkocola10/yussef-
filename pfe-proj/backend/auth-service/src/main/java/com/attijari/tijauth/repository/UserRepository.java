package com.attijari.tijauth.repository;

import com.attijari.tijauth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByAuthenticator(String authenticator);

    boolean existsByAuthenticator(String authenticator);

    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByPhoneAndIdNot(String phone, Long id);

    long countByMasterAgency_Id(Long agencyId);
}
