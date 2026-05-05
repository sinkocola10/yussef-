package com.attijari.tijappointments.repository;

import com.attijari.tijappointments.entity.UserRef;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRefRepository extends JpaRepository<UserRef, Long> {

    /** Load user with master agency for context (avoids LazyInitializationException). */
    @Query("SELECT u FROM UserRef u LEFT JOIN FETCH u.masterAgency WHERE u.id = :id")
    Optional<UserRef> findByIdWithMasterAgency(@Param("id") Long id);

    Optional<UserRef> findByAuthenticator(String authenticator);

    Page<UserRef> findByAuthenticatorContainingIgnoreCase(String q, Pageable pageable);

    /** Search users by authenticator, restricted to given role (e.g. "USER" for beneficiaries). */
    Page<UserRef> findByAuthenticatorContainingIgnoreCaseAndRole(String q, String role, Pageable pageable);

    /** Fetch up to 5 random users with the given role, excluding the given user id (for default beneficiary list). */
    @Query(value = "SELECT * FROM (SELECT * FROM users WHERE role = :role AND id != :excludeId ORDER BY DBMS_RANDOM.VALUE) WHERE ROWNUM <= 5", nativeQuery = true)
    List<UserRef> findRandomUsersByRoleExcluding(@Param("role") String role, @Param("excludeId") Long excludeId);
}

