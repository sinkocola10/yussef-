package com.attijari.tijtransfers.repository;

import com.attijari.tijtransfers.entity.AccountTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, Long> {

    List<AccountTransaction> findAllByOrderByCreatedAtDesc();
    List<AccountTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);
}
