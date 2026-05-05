package com.attijari.tijapi.util;

import java.time.*;
import java.util.Optional;

/**
 * Computes the next instant when an auto-debit should run based on user-chosen
 * schedule (time of day, and for WEEK/MONTH the day of week or day of month).
 */
public final class NextDebitAtCalculator {

    private NextDebitAtCalculator() {}

    /**
     * @param from reference time (e.g. now)
     * @param periodType DAY, WEEK, or MONTH
     * @param periodInterval e.g. 3 for "every 3 days"
     * @param debitTime time of day (e.g. 09:00)
     * @param debitDayOfWeek 1-7 (1=Monday), for WEEK only
     * @param debitDayOfMonth 1-31, for MONTH only
     * @param zone zone for "today" / "next Monday" (default system)
     */
    public static Optional<Instant> computeNext(
            Instant from,
            String periodType,
            Integer periodInterval,
            LocalTime debitTime,
            Integer debitDayOfWeek,
            Integer debitDayOfMonth,
            ZoneId zone) {
        if (periodType == null || debitTime == null) {
            return Optional.empty();
        }
        zone = zone != null ? zone : ZoneId.systemDefault();
        ZonedDateTime ref = from.atZone(zone);
        ZonedDateTime next;
        switch (periodType.toUpperCase()) {
            case "DAY" -> {
                int interval = periodInterval != null && periodInterval > 0 ? periodInterval : 1;
                next = ref.toLocalDate().atTime(debitTime).atZone(zone);
                if (!next.isAfter(ref)) {
                    next = next.plusDays(interval);
                }
            }
            case "WEEK" -> {
                int dayOfWeek = debitDayOfWeek != null && debitDayOfWeek >= 1 && debitDayOfWeek <= 7
                        ? debitDayOfWeek : ref.getDayOfWeek().getValue();
                DayOfWeek target = DayOfWeek.of(dayOfWeek);
                next = ref.toLocalDate().atTime(debitTime).atZone(zone);
                while (next.getDayOfWeek() != target || !next.isAfter(ref)) {
                    next = next.plusDays(1);
                }
            }
            case "MONTH" -> {
                int dayOfMonth = debitDayOfMonth != null && debitDayOfMonth >= 1 && debitDayOfMonth <= 31
                        ? debitDayOfMonth : ref.getDayOfMonth();
                next = ref.toLocalDate().withDayOfMonth(Math.min(dayOfMonth, ref.toLocalDate().lengthOfMonth()))
                        .atTime(debitTime).atZone(zone);
                if (!next.isAfter(ref)) {
                    next = next.plusMonths(1);
                    next = next.withDayOfMonth(Math.min(dayOfMonth, next.toLocalDate().lengthOfMonth()));
                }
            }
            default -> { return Optional.empty(); }
        }
        return Optional.of(next.toInstant());
    }

    public static Optional<Instant> computeNext(
            Instant from,
            String periodType,
            Integer periodInterval,
            LocalTime debitTime,
            Integer debitDayOfWeek,
            Integer debitDayOfMonth) {
        return computeNext(from, periodType, periodInterval, debitTime, debitDayOfWeek, debitDayOfMonth, ZoneId.systemDefault());
    }

    /**
     * Compute the next run time after a previous run (for scheduler: after executing at lastRun).
     */
    public static Optional<Instant> computeNextAfter(
            Instant lastRun,
            String periodType,
            Integer periodInterval,
            LocalTime debitTime,
            Integer debitDayOfWeek,
            Integer debitDayOfMonth,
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
                next = ref.plusMonths(interval);
                int day = debitDayOfMonth != null && debitDayOfMonth >= 1 && debitDayOfMonth <= 31
                        ? debitDayOfMonth : ref.getDayOfMonth();
                next = next.withDayOfMonth(Math.min(day, next.toLocalDate().lengthOfMonth()));
            }
            default -> { return Optional.empty(); }
        }
        return Optional.of(next.toInstant());
    }

    public static Optional<Instant> computeNextAfter(
            Instant lastRun,
            String periodType,
            Integer periodInterval,
            LocalTime debitTime,
            Integer debitDayOfWeek,
            Integer debitDayOfMonth) {
        return computeNextAfter(lastRun, periodType, periodInterval, debitTime, debitDayOfWeek, debitDayOfMonth, ZoneId.systemDefault());
    }
}
