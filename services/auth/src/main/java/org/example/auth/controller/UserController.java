package org.example.auth.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.dto.UpdateRoleRequest;
import org.example.auth.dto.UpdateUserRequest;
import org.example.auth.dto.UserDTO;
import org.example.auth.entity.User;
import org.example.auth.service.UserService;
import org.example.common.dto.ApiResponse;
import org.example.common.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * REST controller for user management (Admin only)
 * Provides endpoints for CRUD operations on users
 */
@RestController
@RequestMapping("/api/v1/auth/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;

    /**
     * Get all users with pagination and optional filters
     * 
     * @param tenantId optional tenant filter
     * @param role optional role filter
     * @param search optional search query
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param sortBy sort field (default: createdAt)
     * @param sortDir sort direction (default: desc)
     * @return paginated list of users
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getAllUsers(
            @RequestParam(required = false) UUID tenantId,
            @RequestParam(required = false) UserRole role,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        log.info("Fetching users - tenantId: {}, role: {}, search: '{}', page: {}, size: {}", 
                 tenantId, role, search, page, size);
        
        // Create pageable with sorting
        Sort sort = sortDir.equalsIgnoreCase("asc") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Fetch users based on filters
        Page<User> userPage;
        if (search != null && !search.trim().isEmpty()) {
            userPage = userService.searchUsers(search.trim(), pageable);
        } else if (tenantId != null) {
            userPage = userService.getUsersByTenant(tenantId, pageable);
        } else if (role != null) {
            userPage = userService.getUsersByRole(role, pageable);
        } else {
            userPage = userService.getAllUsers(pageable);
        }
        
        // Convert to DTOs
        Page<UserDTO> userDTOPage = userPage.map(this::convertToDTO);
        
        // Build response with pagination metadata
        Map<String, Object> response = new HashMap<>();
        response.put("users", userDTOPage.getContent());
        response.put("currentPage", userDTOPage.getNumber());
        response.put("totalItems", userDTOPage.getTotalElements());
        response.put("totalPages", userDTOPage.getTotalPages());
        response.put("pageSize", userDTOPage.getSize());
        response.put("hasNext", userDTOPage.hasNext());
        response.put("hasPrevious", userDTOPage.hasPrevious());
        
        return ApiResponse.success(response, "Users retrieved successfully");
    }

    /**
     * Get user by ID
     * 
     * @param id user ID
     * @return user details
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserDTO> getUserById(@PathVariable UUID id) {
        log.info("Fetching user by ID: {}", id);
        
        User user = userService.getUserById(id);
        UserDTO userDTO = convertToDTO(user);
        
        return ApiResponse.success(userDTO, "User retrieved successfully");
    }

    /**
     * Update user information
     * 
     * @param id user ID
     * @param request update request
     * @return updated user details
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserDTO> updateUser(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserRequest request) {
        
        log.info("Updating user: {}", id);
        
        User updatedUser = userService.updateUser(
                id,
                request.getFirstName(),
                request.getLastName(),
                request.getEmail(),
                request.getIsEnabled()
        );
        
        UserDTO userDTO = convertToDTO(updatedUser);
        
        return ApiResponse.success(userDTO, "User updated successfully");
    }

    /**
     * Update user role
     * 
     * @param id user ID
     * @param request role update request
     * @return updated user details
     */
    @PutMapping("/{id}/roles")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserDTO> updateUserRole(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRoleRequest request) {
        
        log.info("Updating role for user: {} to: {}", id, request.getRole());
        
        User updatedUser = userService.updateUserRole(id, request.getRole());
        UserDTO userDTO = convertToDTO(updatedUser);
        
        return ApiResponse.success(userDTO, "User role updated successfully");
    }

    /**
     * Delete user (soft delete - disables the user)
     * 
     * @param id user ID
     * @return success message
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteUser(@PathVariable UUID id) {
        log.info("Deleting user: {}", id);
        
        userService.deleteUser(id);
        
        return ApiResponse.success(null, "User deleted successfully");
    }

    /**
     * Enable user account
     * 
     * @param id user ID
     * @return updated user details
     */
    @PutMapping("/{id}/enable")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserDTO> enableUser(@PathVariable UUID id) {
        log.info("Enabling user: {}", id);
        
        User enabledUser = userService.enableUser(id);
        UserDTO userDTO = convertToDTO(enabledUser);
        
        return ApiResponse.success(userDTO, "User enabled successfully");
    }

    /**
     * Get user statistics
     * 
     * @return user statistics
     */
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getUserStats() {
        log.info("Fetching user statistics");
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userService.getTotalUserCount());
        stats.put("enabledUsers", userService.getEnabledUserCount());
        
        return ApiResponse.success(stats, "User statistics retrieved successfully");
    }

    /**
     * Convert User entity to UserDTO
     */
    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole())
                .tenantId(user.getTenant() != null ? user.getTenant().getId() : null)
                .tenantName(user.getTenant() != null ? user.getTenant().getName() : null)
                .isEnabled(user.getIsEnabled())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .createdBy(user.getCreatedBy())
                .lastModifiedBy(user.getUpdatedBy())
                .build();
    }
}
