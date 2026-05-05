package com.attijari.tijtransfers.dto;

import java.math.BigDecimal;

public record TransferDto(
        Long id,
        Long toUserId,
        String toUserName,
        BigDecimal amount,
        String reference,
        String createdAt
) {}
