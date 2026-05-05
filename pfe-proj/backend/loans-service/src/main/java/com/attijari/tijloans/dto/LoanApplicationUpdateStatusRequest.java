package com.attijari.tijloans.dto;

import jakarta.validation.constraints.NotBlank;

public record LoanApplicationUpdateStatusRequest(
        @NotBlank String status,
        String adminNotes
) {}
