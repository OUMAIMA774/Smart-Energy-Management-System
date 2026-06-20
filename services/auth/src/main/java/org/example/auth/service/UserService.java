package org.example.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.entity.User;
import org.example.auth.repository.UserRepository;
import org.example.common.enums.UserRole;
import org.example.common.exception.ResourceNotFoundException;
import org.example.common.exception.ValidationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Service for managing user operations (Admin only)
 * Provides CRUD operations and role management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserService {

    private final UserRepository userRepository;

    /**
     * Get all users with pagination
     * 
     * @param pageable pagination parameters
     * @return page of users
     */
    @Transactional(readOnly = true)
    public Page<User> getAllUsers(Pageable pageable) {
        log.debug("Fetching all users with pagination: {}", pageable);
        return userRepository.findAll(pageable);
    }

    /**
     * Get users by tenant with pagination
     * 
     * @param tenantId tenant ID
     * @param pageable pagination parameters
     * @return page of users for the tenant
     */
    @Transactional(readOnly = true)
    public Page<User> getUsersByTenant(UUID tenantId, Pageable pageable) {
        log.debug("Fetching users for tenant: {} with pagination: {}", tenantId, pageable);
        return userRepository.findByTenantId(tenantId, pageable);
    }

    /**
     * Get users by role with pagination
     * 
     * @param role user role
     * @param pageable pagination parameters
     * @return page of users with the specified role
     */
    @Transactional(readOnly = true)
    public Page<User> getUsersByRole(UserRole role, Pageable pageable) {
        log.debug("Fetching users with role: {} with pagination: {}", role, pageable);
        return userRepository.findByRole(role, pageable);
    }

    /**
     * Search users by query (username, email, firstName, lastName)
     * 
     * @param query search query
     * @param pageable pagination parameters
     * @return page of matching users
     */
    @Transactional(readOnly = true)
    public Page<User> searchUsers(String query, Pageable pageable) {
        log.debug("Searching users with query: '{}' with pagination: {}", query, pageable);
        return userRepository.searchUsers(query, pageable);
    }

    /**
     * Get user by ID
     * 
     * @param userId user ID
     * @return user entity
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional(readOnly = true)
    public User getUserById(UUID userId) {
        log.debug("Fetching user by ID: {}", userId);
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
    }

    /**
     * Update user information
     * 
     * @param userId user ID
     * @param firstName first name (optional)
     * @param lastName last name (optional)
     * @param email email (optional, must be unique)
     * @param isEnabled enabled status (optional)
     * @return updated user entity
     * @throws ResourceNotFoundException if user not found
     * @throws ValidationException if email already exists
     */
    public User updateUser(UUID userId, String firstName, String lastName, String email, Boolean isEnabled) {
        log.info("Updating user: {}", userId);
        
        User user = getUserById(userId);
        
        // Update fields if provided
        if (firstName != null) {
            user.setFirstName(firstName);
        }
        
        if (lastName != null) {
            user.setLastName(lastName);
        }
        
        if (email != null && !email.equals(user.getEmail())) {
            // Check if email already exists
            if (userRepository.existsByEmail(email)) {
                throw new ValidationException("Email already exists: " + email);
            }
            user.setEmail(email);
        }
        
        if (isEnabled != null) {
            user.setIsEnabled(isEnabled);
        }
        
        User updatedUser = userRepository.save(user);
        log.info("User updated successfully: {}", userId);
        
        return updatedUser;
    }

    /**
     * Update user role
     * 
     * @param userId user ID
     * @param newRole new role
     * @return updated user entity
     * @throws ResourceNotFoundException if user not found
     */
    public User updateUserRole(UUID userId, UserRole newRole) {
        log.info("Updating role for user: {} to: {}", userId, newRole);
        
        User user = getUserById(userId);
        user.setRole(newRole);
        
        User updatedUser = userRepository.save(user);
        log.info("User role updated successfully: {}", userId);
        
        return updatedUser;
    }

    /**
     * Delete user (soft delete by disabling)
     * 
     * @param userId user ID
     * @throws ResourceNotFoundException if user not found
     */
    public void deleteUser(UUID userId) {
        log.info("Deleting (disabling) user: {}", userId);
        
        User user = getUserById(userId);
        user.setIsEnabled(false);
        
        userRepository.save(user);
        log.info("User disabled successfully: {}", userId);
    }

    /**
     * Hard delete user (permanently remove from database)
     * Use with caution - this operation cannot be undone
     * 
     * @param userId user ID
     * @throws ResourceNotFoundException if user not found
     */
    public void hardDeleteUser(UUID userId) {
        log.warn("Hard deleting user: {}", userId);
        
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with ID: " + userId);
        }
        
        userRepository.deleteById(userId);
        log.warn("User permanently deleted: {}", userId);
    }

    /**
     * Enable user account
     * 
     * @param userId user ID
     * @return updated user entity
     * @throws ResourceNotFoundException if user not found
     */
    public User enableUser(UUID userId) {
        log.info("Enabling user: {}", userId);
        
        User user = getUserById(userId);
        user.setIsEnabled(true);
        
        User updatedUser = userRepository.save(user);
        log.info("User enabled successfully: {}", userId);
        
        return updatedUser;
    }

    /**
     * Get total user count
     * 
     * @return total number of users
     */
    @Transactional(readOnly = true)
    public long getTotalUserCount() {
        return userRepository.count();
    }

    /**
     * Get enabled user count
     * 
     * @return number of enabled users
     */
    @Transactional(readOnly = true)
    public long getEnabledUserCount() {
        return userRepository.countByIsEnabledTrue();
    }

    /**
     * Get user count by tenant
     * 
     * @param tenantId tenant ID
     * @return number of users in the tenant
     */
    @Transactional(readOnly = true)
    public long getUserCountByTenant(UUID tenantId) {
        return userRepository.countByTenantId(tenantId);
    }
}
