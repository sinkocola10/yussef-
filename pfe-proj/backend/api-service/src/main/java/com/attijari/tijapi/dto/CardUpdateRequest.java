package com.attijari.tijapi.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public record CardUpdateRequest(
        @Pattern(regexp = "physical|virtual", message = "type must be physical or virtual")
        String type,
        @DecimalMin(value = "0", message = "balanceOrLimit must be >= 0")
        BigDecimal balanceOrLimit
) {}
