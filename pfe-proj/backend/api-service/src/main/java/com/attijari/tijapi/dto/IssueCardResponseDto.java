package com.attijari.tijapi.dto;

import java.math.BigDecimal;

/**
 * Response for POST /api/admin/cards (issue).
 * Includes one-time cardNumber and cvc (shown once, not stored).
 */
public record IssueCardResponseDto(
        Long id,
        Long userId,
        String userName,
        String type,
        String last4,
        String expiry,
        String status,
        BigDecimal balanceOrLimit,
        String cardNumber,
        String cvc
) {}
