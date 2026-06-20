package org.example.common.enums;

/**
 * Status of a user account
 */
public enum UserStatus {
    ACTIVE,                 // User is active
    INACTIVE,               // User is inactive
    LOCKED,                 // User account is locked
    PENDING_VERIFICATION    // User is pending email verification
}
