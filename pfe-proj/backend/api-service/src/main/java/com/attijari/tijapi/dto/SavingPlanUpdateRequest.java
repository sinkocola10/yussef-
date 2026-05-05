package com.attijari.tijapi.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record SavingPlanUpdateRequest(
        @NotBlank(message = "name is required")
        String name,
        @NotNull(message = "monthlySaving is required")
        @DecimalMin(value = "0", message = "monthlySaving must be >= 0")
        BigDecimal monthlySaving,
        @NotNull(message = "currentAmount is required")
        @DecimalMin(value = "0", message = "currentAmount must be >= 0")
        BigDecimal currentAmount,
        @NotNull(message = "targetAmount is required")
        @DecimalMin(value = "0", message = "targetAmount must be >= 0")
        BigDecimal targetAmount,
        String periodType,
        Integer periodInterval,
        @DecimalMin(value = "0", message = "amountPerPeriod must be >= 0")
        BigDecimal amountPerPeriod,
        String currency,
        Boolean autoDebitEnabled,
        String debitTime,
        Integer debitDayOfWeek,
        Integer debitDayOfMonth
) {}
