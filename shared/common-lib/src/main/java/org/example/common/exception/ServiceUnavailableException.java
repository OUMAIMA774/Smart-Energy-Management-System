package org.example.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a service is unavailable
 */
public class ServiceUnavailableException extends SemsException {
    
    public ServiceUnavailableException(String serviceName) {
        super(
            "SERVICE_UNAVAILABLE",
            String.format("Service '%s' is currently unavailable", serviceName),
            HttpStatus.SERVICE_UNAVAILABLE
        );
    }
    
    public ServiceUnavailableException(String serviceName, Throwable cause) {
        super(
            "SERVICE_UNAVAILABLE",
            String.format("Service '%s' is currently unavailable", serviceName),
            HttpStatus.SERVICE_UNAVAILABLE,
            cause
        );
    }
}
