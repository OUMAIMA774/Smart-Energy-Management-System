package org.example.common.enums;

/**
 * User roles for role-based access control
 */
public enum UserRole {
    ADMIN,      // Full system access
    MANAGER,    // Manage tenants, sensors, alerts
    ANALYST,    // View analytics and reports
    VIEWER      // Read-only access
}
