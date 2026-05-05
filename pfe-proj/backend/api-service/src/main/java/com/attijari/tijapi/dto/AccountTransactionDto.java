package com.attijari.tijapi.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record AccountTransactionDto(
        Long id,
        Long userId,
        String userName,
        String type,
        BigDecimal amount,
        String createdAt
) {}
