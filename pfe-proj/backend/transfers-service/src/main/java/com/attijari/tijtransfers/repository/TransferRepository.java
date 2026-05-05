package com.attijari.tijtransfers.repository;

import com.attijari.tijtransfers.entity.Transfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransferRepository extends JpaRepository<Transfer, Long> {

    List<Transfer> findByFromUserIdOrderByCreatedAtDesc(Long fromUserId);
    List<Transfer> findAllByOrderByCreatedAtDesc();
}
