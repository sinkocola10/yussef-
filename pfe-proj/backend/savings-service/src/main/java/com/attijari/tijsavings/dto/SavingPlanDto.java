package com.attijari.tijsavings.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record SavingPlanDto(
        Long id,
        Long userId,
        String userName,
        String name,
        BigDecimal monthlySaving,
        BigDecimal currentAmount,
        BigDecimal targetAmount,
        String periodType,
        Integer periodInterval,
        BigDecimal amountPerPeriod,
        String currency,
        Boolean autoDebitEnabled,
        String debitTime,  // HH:mm
        Integer debitDayOfWeek,
        Integer debitDayOfMonth,
        Instant nextDebitAt,
        String userAuthenticator
) {}
