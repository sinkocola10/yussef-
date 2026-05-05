package com.attijari.tijapi.repository;

import com.attijari.tijapi.entity.Transfer;

import java.util.List;

public interface TransferRepository extends org.springframework.data.jpa.repository.JpaRepository<Transfer, Long> {

    List<Transfer> findByFromUserIdOrderByCreatedAtDesc(Long fromUserId);

    List<Transfer> findAllByOrderByCreatedAtDesc();
}
