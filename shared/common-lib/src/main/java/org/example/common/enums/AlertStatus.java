package org.example.common.enums;

/**
 * Status of an alert
 */
public enum AlertStatus {
    NEW,            // Alert just created
    ACKNOWLEDGED,   // Alert has been acknowledged by user
    RESOLVED,       // Alert has been resolved
    DISMISSED       // Alert has been dismissed
}
