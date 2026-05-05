package com.attijari.tijapi.dto;

import java.math.BigDecimal;

public record AdminTransferDto(
        Long id,
        Long fromUserId,
        String fromUserName,
        Long toUserId,
        String toUserName,
        BigDecimal amount,
        String reference,
        String createdAt
) {}
