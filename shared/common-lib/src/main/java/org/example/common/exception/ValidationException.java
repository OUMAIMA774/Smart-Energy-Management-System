package org.example.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

import java.util.ArrayList;
import java.util.List;

/**
 * Exception thrown when validation fails
 */
@Getter
public class ValidationException extends SemsException {
    
    private final List<ValidationError> errors;
    
    public ValidationException(String message) {
        super("VALIDATION_ERROR", message, HttpStatus.BAD_REQUEST);
        this.errors = new ArrayList<>();
    }
    
    public ValidationException(String message, List<ValidationError> errors) {
        super("VALIDATION_ERROR", message, HttpStatus.BAD_REQUEST);
        this.errors = errors != null ? errors : new ArrayList<>();
    }
    
    public ValidationException(List<ValidationError> errors) {
        super("VALIDATION_ERROR", "Validation failed", HttpStatus.BAD_REQUEST);
        this.errors = errors != null ? errors : new ArrayList<>();
    }
    
    @Getter
    public static class ValidationError {
        private final String field;
        private final String message;
        private final Object rejectedValue;
        
        public ValidationError(String field, String message) {
            this(field, message, null);
        }
        
        public ValidationError(String field, String message, Object rejectedValue) {
            this.field = field;
            this.message = message;
            this.rejectedValue = rejectedValue;
        }
    }
}
