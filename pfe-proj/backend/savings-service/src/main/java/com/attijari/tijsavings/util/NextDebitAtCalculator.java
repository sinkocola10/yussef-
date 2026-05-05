package com.attijari.tijsavings.util;

import java.time.*;
import java.util.Optional;

public final class NextDebitAtCalculator {

    private NextDebitAtCalculator() {}

    public static Optional<Instant> computeNext(Instant from, String periodType, Integer periodInterval,
                                                LocalTime debitTime, Integer debitDayOfWeek, Integer debitDayOfMonth,
                                                ZoneId zone) {
        if (periodType == null || debitTime == null) return Optional.empty();
        zone = zone != null ? zone : ZoneId.systemDefault();
        ZonedDateTime ref = from.atZone(zone);
        ZonedDateTime next;
        switch (periodType.toUpperCase()) {
            case "DAY" -> {
                int interval = periodInterval != null && periodInterval > 0 ? periodInterval : 1;
                next = ref.toLocalDate().atTime(debitTime).atZone(zone);
                if (!next.isAfter(ref)) next = next.plusDays(interval);
            }
            case "WEEK" -> {
                int dayOfWeek = debitDayOfWeek != null && debitDayOfWeek >= 1 && debitDayOfWeek <= 7 ? debitDayOfWeek : ref.getDayOfWeek().getValue();
                DayOfWeek target = DayOfWeek.of(dayOfWeek);
                next = ref.toLocalDate().atTime(debitTime).atZone(zone);
                while (next.getDayOfWeek() != target || !next.isAfter(ref)) next = next.plusDays(1);
            }
            case "MONTH" -> {
                int dayOfMonth = debitDayOfMonth != null && debitDayOfMonth >= 1 && debitDayOfMonth <= 31 ? debitDayOfMonth : ref.getDayOfMonth();
                next = ref.toLocalDate().withDayOfMonth(Math.min(dayOfMonth, ref.toLocalDate().lengthOfMonth())).atTime(debitTime).atZone(zone);
                if (!next.isAfter(ref)) {
                    next = next.plusMonths(1);
                    next = next.withDayOfMonth(Math.min(dayOfMonth, next.toLocalDate().lengthOfMonth()));
                }
            }
            default -> { return Optional.empty(); }
        }
        return Optional.of(next.toInstant());
    }

    public static Optional<Instant> computeNext(Instant from, String periodType, Integer periodInterval,
                                                LocalTime debitTime, Integer debitDayOfWeek, Integer debitDayOfMonth) {
        return computeNext(from, periodType, periodInterval, debitTime, debitDayOfWeek, debitDayOfMonth, ZoneId.systemDefault());
    }

    public static Optional<Instant> computeNextAfter(Instant lastRun, String periodType, Integer periodInterval,
                                                   LocalTime debitTime, Integer debitDayOfWeek, Integer debitDayOfMonth,
                                                   ZoneId zone) {
        if (periodType == null || debitTime == null) return Optional.empty();
        zone = zone != null ? zone : ZoneId.systemDefault();
        ZonedDateTime ref = lastRun.atZone(zone);
        int interval = periodInterval != null && periodInterval > 0 ? periodInterval : 1;
        ZonedDateTime next;
        switch (periodType.toUpperCase()) {
            case "DAY" -> next = ref.plusDays(interval).toLocalDate().atTime(debitTime).atZone(zone);
            case "WEEK" -> next = ref.plusWeeks(interval).toLocalDate().atTime(debitTime).atZone(zone);
            case "MONTH" -> {
                ZonedDateTime nextMonth = ref.plusMonths(interval);
                int day = debitDayOfMonth != null && debitDayOfMonth >= 1 && debitDayOfMonth <= 31 ? debitDayOfMonth : ref.getDayOfMonth();
                next = nextMonth.toLocalDate().withDayOfMonth(Math.min(day, nextMonth.toLocalDate().lengthOfMonth())).atTime(debitTime).atZone(zone);
            }
            default -> { return Optional.empty(); }
        }
        return Optional.of(next.toInstant());
    }

    public static Optional<Instant> computeNextAfter(Instant lastRun, String periodType, Integer periodInterval,
                                                     LocalTime debitTime, Integer debitDayOfWeek, Integer debitDayOfMonth) {
        return computeNextAfter(lastRun, periodType, periodInterval, debitTime, debitDayOfWeek, debitDayOfMonth, ZoneId.systemDefault());
    }
}
