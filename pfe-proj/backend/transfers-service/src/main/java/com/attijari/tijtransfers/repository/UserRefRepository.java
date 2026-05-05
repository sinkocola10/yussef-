package com.attijari.tijtransfers.repository;

import com.attijari.tijtransfers.entity.UserRef;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRefRepository extends JpaRepository<UserRef, Long> {

    Optional<UserRef> findByAuthenticator(String authenticator);

    Page<UserRef> findByAuthenticatorContainingIgnoreCaseAndRole(String q, String role, Pageable pageable);

    @Query(value = "SELECT * FROM (SELECT * FROM users WHERE role = :role AND id != :excludeId ORDER BY DBMS_RANDOM.VALUE) WHERE ROWNUM <= 5", nativeQuery = true)
    List<UserRef> findRandomUsersByRoleExcluding(@Param("role") String role, @Param("excludeId") Long excludeId);
}
