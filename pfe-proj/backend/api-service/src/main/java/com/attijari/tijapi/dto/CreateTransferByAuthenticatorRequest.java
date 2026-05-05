package com.attijari.tijapi.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateTransferByAuthenticatorRequest(
        @NotBlank(message = "recipientAuthenticator is required")
        String recipientAuthenticator,
        @NotNull(message = "amount is required")
        @DecimalMin(value = "0.01", message = "amount must be positive")
        BigDecimal amount,
        @Size(max = 500)
        String reference
) {}
