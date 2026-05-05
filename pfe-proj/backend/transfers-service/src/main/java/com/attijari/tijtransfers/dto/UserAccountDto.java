package com.attijari.tijtransfers.dto;

import java.math.BigDecimal;

public record UserAccountDto(Long userId, String userName, BigDecimal balance) {}
