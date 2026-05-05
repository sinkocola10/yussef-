package com.attijari.tijtransfers.dto;

import java.math.BigDecimal;

public record AccountTransactionDto(
        Long id,
        Long userId,
        String userName,
        String type,
        BigDecimal amount,
        String createdAt
) {}
