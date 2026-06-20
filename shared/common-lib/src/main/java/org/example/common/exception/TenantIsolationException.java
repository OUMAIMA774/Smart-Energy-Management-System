package org.example.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when tenant isolation is violated
 */
public class TenantIsolationException extends SemsException {
    
    public TenantIsolationException(String message) {
        super("TENANT_ISOLATION_VIOLATION", message, HttpStatus.FORBIDDEN);
    }
    
    public TenantIsolationException(String tenantId, String resourceId) {
        super(
            "TENANT_ISOLATION_VIOLATION",
            String.format("Access denied: Tenant '%s' cannot access resource '%s'", tenantId, resourceId),
            HttpStatus.FORBIDDEN
        );
    }
}
