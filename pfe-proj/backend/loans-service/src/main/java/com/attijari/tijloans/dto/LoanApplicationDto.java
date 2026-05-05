package com.attijari.tijloans.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record LoanApplicationDto(
        Long id,
        Long userId,
        String userName,
        String loanType,
        BigDecimal amountRequested,
        Integer durationMonths,
        String purpose,
        String employmentType,
        BigDecimal monthlyIncome,
        Integer vehicleFiscalPower,
        BigDecimal vehicleValue,
        BigDecimal propertyValue,
        String status,
        String adminNotes,
        Instant submittedAt,
        Instant updatedAt,
        int documentCount
) {}
