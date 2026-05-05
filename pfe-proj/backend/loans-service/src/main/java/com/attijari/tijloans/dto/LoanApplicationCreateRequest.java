package com.attijari.tijloans.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record LoanApplicationCreateRequest(
        @NotBlank String loanType,
        @NotNull @DecimalMin("1000") BigDecimal amountRequested,
        @NotNull @Min(1) @Max(300) Integer durationMonths,
        String purpose,
        @NotBlank String employmentType,
        @NotNull @DecimalMin("1") BigDecimal monthlyIncome,
        Integer vehicleFiscalPower,
        BigDecimal vehicleValue,
        BigDecimal propertyValue
) {}
