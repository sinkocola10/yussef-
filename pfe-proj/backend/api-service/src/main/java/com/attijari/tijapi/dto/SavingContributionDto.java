package com.attijari.tijapi.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record SavingContributionDto(
        Long id,
        BigDecimal amount,
        String type,
        Instant createdAt
) {}
