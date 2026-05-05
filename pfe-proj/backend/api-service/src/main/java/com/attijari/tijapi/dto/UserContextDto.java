package com.attijari.tijapi.dto;

import java.util.List;

/**
 * Full user context for AI knowledge injection: profile, balance, cards,
 * saving plans, last 5 transactions, appointments with status.
 */
public record UserContextDto(
        UserContextUserDto user,
        UserAccountSummaryDto account,
        List<CardDto> cards,
        List<SavingPlanDto> savingPlans,
        List<AccountTransactionDto> lastTransactions,
        List<AppointmentDto> appointments
) {}
