package com.attijari.tijtransfers.dto;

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
