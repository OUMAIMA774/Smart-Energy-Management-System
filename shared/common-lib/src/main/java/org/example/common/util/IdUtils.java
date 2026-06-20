package org.example.common.util;

import java.util.UUID;

/**
 * Utility class for ID generation
 */
public final class IdUtils {
    
    private IdUtils() {
        throw new UnsupportedOperationException("Utility class cannot be instantiated");
    }
    
    /**
     * Generate a unique UUID string
     */
    public static String generateId() {
        return UUID.randomUUID().toString();
    }
    
    /**
     * Generate a unique UUID without hyphens
     */
    public static String generateCompactId() {
        return UUID.randomUUID().toString().replace("-", "");
    }
    
    /**
     * Validate UUID format
     */
    public static boolean isValidUuid(String uuid) {
        if (uuid == null) {
            return false;
        }
        try {
            UUID.fromString(uuid);
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
