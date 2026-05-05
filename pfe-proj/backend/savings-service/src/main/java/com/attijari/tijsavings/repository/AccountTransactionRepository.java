package com.attijari.tijsavings.repository;

import com.attijari.tijsavings.entity.AccountTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, Long> {

    List<AccountTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);
}
