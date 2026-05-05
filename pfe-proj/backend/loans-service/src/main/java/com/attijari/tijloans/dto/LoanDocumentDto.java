package com.attijari.tijloans.dto;

import java.time.Instant;

public record LoanDocumentDto(
        Long id,
        Long loanApplicationId,
        String docType,
        String fileName,
        String contentType,
        Instant uploadedAt
) {}
