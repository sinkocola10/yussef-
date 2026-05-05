package com.attijari.tijsavings.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record SavingPlanCreateRequest(
        @NotBlank(message = "name is required") String name,
        @NotNull @DecimalMin("0") BigDecimal monthlySaving,
        @NotNull @DecimalMin("0") BigDecimal currentAmount,
        @NotNull @DecimalMin("0") BigDecimal targetAmount,
        String periodType,
        Integer periodInterval,
        @DecimalMin("0") BigDecimal amountPerPeriod,
        String currency,
        Boolean autoDebitEnabled,
        String debitTime,
        Integer debitDayOfWeek,
        Integer debitDayOfMonth
) {}
