package com.attijari.tijloans.repository;

import com.attijari.tijloans.entity.LoanDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoanDocumentRepository extends JpaRepository<LoanDocument, Long> {
    List<LoanDocument> findByLoanApplicationIdOrderByUploadedAtDesc(Long loanApplicationId);
    void deleteByLoanApplicationId(Long loanApplicationId);
}
