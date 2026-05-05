package com.attijari.tijapi.repository;

import com.attijari.tijapi.entity.Card;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CardRepository extends JpaRepository<Card, Long> {

    boolean existsByLast4AndExpiry(String last4, String expiry);

    List<Card> findByUserIdOrderByIdDesc(Long userId);
}
