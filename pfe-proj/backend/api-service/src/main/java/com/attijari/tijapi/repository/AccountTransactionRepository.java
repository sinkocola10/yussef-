package com.attijari.tijapi.repository;

import com.attijari.tijapi.entity.AccountTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, Long> {

    List<AccountTransaction> findAllByOrderByCreatedAtDesc();

    List<AccountTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);
}
