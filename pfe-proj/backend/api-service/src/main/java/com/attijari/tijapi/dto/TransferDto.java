package com.attijari.tijapi.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record TransferDto(
        Long id,
        Long toUserId,
        String toUserName,
        BigDecimal amount,
        String reference,
        String createdAt
) {}
