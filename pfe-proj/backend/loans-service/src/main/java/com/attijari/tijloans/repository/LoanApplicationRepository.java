package com.attijari.tijloans.repository;

import com.attijari.tijloans.entity.LoanApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    List<LoanApplication> findByUserIdOrderBySubmittedAtDesc(Long userId);
    List<LoanApplication> findAllByOrderBySubmittedAtDesc();
}
