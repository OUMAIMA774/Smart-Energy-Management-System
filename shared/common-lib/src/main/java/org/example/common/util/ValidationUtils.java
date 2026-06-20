package org.example.common.util;

import org.example.common.exception.ValidationException;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Utility class for validation operations
 */
public final class ValidationUtils {
    
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );
    
    private ValidationUtils() {
        throw new UnsupportedOperationException("Utility class cannot be instantiated");
    }
    
    /**
     * Check if string is null or empty
     */
    public static boolean isNullOrEmpty(String str) {
        return str == null || str.trim().isEmpty();
    }
    
    /**
     * Check if string is not null and not empty
     */
    public static boolean isNotEmpty(String str) {
        return !isNullOrEmpty(str);
    }
    
    /**
     * Validate email format
     */
    public static boolean isValidEmail(String email) {
        return isNotEmpty(email) && EMAIL_PATTERN.matcher(email).matches();
    }
    
    /**
     * Validate that value is within range
     */
    public static boolean isInRange(Double value, Double min, Double max) {
        if (value == null) {
            return false;
        }
        if (min != null && value < min) {
            return false;
        }
        if (max != null && value > max) {
            return false;
        }
        return true;
    }
    
    /**
     * Require non-null value
     */
    public static <T> T requireNonNull(T value, String fieldName) {
        if (value == null) {
            throw new ValidationException(
                    List.of(new ValidationException.ValidationError(fieldName, "Field is required"))
            );
        }
        return value;
    }
    
    /**
     * Require non-empty string
     */
    public static String requireNonEmpty(String value, String fieldName) {
        if (isNullOrEmpty(value)) {
            throw new ValidationException(
                    List.of(new ValidationException.ValidationError(fieldName, "Field cannot be empty"))
            );
        }
        return value;
    }
    
    /**
     * Validate and collect multiple validation errors
     */
    public static class ValidationBuilder {
        private final List<ValidationException.ValidationError> errors = new ArrayList<>();
        
        public ValidationBuilder notNull(Object value, String fieldName) {
            if (value == null) {
                errors.add(new ValidationException.ValidationError(fieldName, "Field is required"));
            }
            return this;
        }
        
        public ValidationBuilder notEmpty(String value, String fieldName) {
            if (isNullOrEmpty(value)) {
                errors.add(new ValidationException.ValidationError(fieldName, "Field cannot be empty"));
            }
            return this;
        }
        
        public ValidationBuilder validEmail(String email, String fieldName) {
            if (isNotEmpty(email) && !isValidEmail(email)) {
                errors.add(new ValidationException.ValidationError(fieldName, "Invalid email format", email));
            }
            return this;
        }
        
        public ValidationBuilder inRange(Double value, Double min, Double max, String fieldName) {
            if (value != null && !isInRange(value, min, max)) {
                String message = String.format("Value must be between %s and %s", min, max);
                errors.add(new ValidationException.ValidationError(fieldName, message, value));
            }
            return this;
        }
        
        public void validate() {
            if (!errors.isEmpty()) {
                throw new ValidationException(errors);
            }
        }
        
        public boolean hasErrors() {
            return !errors.isEmpty();
        }
        
        public List<ValidationException.ValidationError> getErrors() {
            return new ArrayList<>(errors);
        }
    }
    
    /**
     * Create a new validation builder
     */
    public static ValidationBuilder builder() {
        return new ValidationBuilder();
    }
}
