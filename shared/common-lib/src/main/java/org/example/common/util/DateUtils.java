package org.example.common.util;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

/**
 * Utility class for date and time operations
 */
public final class DateUtils {
    
    private static final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ISO_INSTANT;
    private static final ZoneId UTC = ZoneId.of("UTC");
    
    private DateUtils() {
        throw new UnsupportedOperationException("Utility class cannot be instantiated");
    }
    
    /**
     * Get current timestamp
     */
    public static Instant now() {
        return Instant.now();
    }
    
    /**
     * Check if timestamp is in the future
     */
    public static boolean isFuture(Instant timestamp) {
        return timestamp.isAfter(Instant.now());
    }
    
    /**
     * Check if timestamp is in the past
     */
    public static boolean isPast(Instant timestamp) {
        return timestamp.isBefore(Instant.now());
    }
    
    /**
     * Check if timestamp is older than specified hours
     */
    public static boolean isOlderThan(Instant timestamp, long hours) {
        Instant threshold = Instant.now().minus(hours, ChronoUnit.HOURS);
        return timestamp.isBefore(threshold);
    }
    
    /**
     * Format instant to ISO string
     */
    public static String formatToIso(Instant instant) {
        return ISO_FORMATTER.format(instant);
    }
    
    /**
     * Parse ISO string to instant
     */
    public static Instant parseFromIso(String isoString) {
        return Instant.parse(isoString);
    }
    
    /**
     * Convert instant to LocalDateTime in UTC
     */
    public static LocalDateTime toLocalDateTime(Instant instant) {
        return LocalDateTime.ofInstant(instant, UTC);
    }
    
    /**
     * Get start of day for given instant
     */
    public static Instant startOfDay(Instant instant) {
        return instant.truncatedTo(ChronoUnit.DAYS);
    }
    
    /**
     * Get end of day for given instant
     */
    public static Instant endOfDay(Instant instant) {
        return startOfDay(instant).plus(1, ChronoUnit.DAYS).minus(1, ChronoUnit.MILLIS);
    }
    
    /**
     * Calculate duration between two instants in seconds
     */
    public static long durationInSeconds(Instant start, Instant end) {
        return ChronoUnit.SECONDS.between(start, end);
    }
    
    /**
     * Add hours to instant
     */
    public static Instant addHours(Instant instant, long hours) {
        return instant.plus(hours, ChronoUnit.HOURS);
    }
    
    /**
     * Add days to instant
     */
    public static Instant addDays(Instant instant, long days) {
        return instant.plus(days, ChronoUnit.DAYS);
    }
}
