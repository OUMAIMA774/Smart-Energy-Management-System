package org.example.auth.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.dto.*;
import org.example.auth.entity.User;
import org.example.auth.security.JwtTokenProvider;
import org.example.auth.service.AuthenticationService;
import org.example.auth.service.PasswordService;
import org.example.common.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Authentication REST Controller
 * 
 * Handles all authentication-related endpoints:
 * - User registration
 * - Login/Logout
 * - Token refresh
 * - Password management (change, forgot, reset)
 * - Current user info
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthenticationService authenticationService;
    private final PasswordService passwordService;
    private final JwtTokenProvider jwtTokenProvider;

    /**
     * Register a new user
     * 
     * POST /api/v1/auth/register
     * 
     * @param request registration request
     * @return created user info
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(
            @Valid @RequestBody RegisterRequest request) {
        
        log.info("Registration request for username: {}", request.getUsername());
        
        User user = authenticationService.register(request);
        
        Map<String, Object> data = new HashMap<>();
        data.put("userId", user.getId());
        data.put("username", user.getUsername());
        data.put("email", user.getEmail());
        data.put("role", user.getRole().name());
        data.put("tenantId", user.getTenant().getId());
        data.put("message", "User registered successfully");
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(data, "User registered successfully"));
    }

    /**
     * Authenticate user and generate tokens
     * 
     * POST /api/v1/auth/login
     * 
     * @param request login request
     * @return login response with tokens
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        
        log.info("Login request for: {}", request.getUsernameOrEmail());
        
        LoginResponse response = authenticationService.login(request);
        
        return ResponseEntity.ok(ApiResponse.success(response, "Login successful"));
    }

    /**
     * Refresh access token using refresh token
     * 
     * POST /api/v1/auth/refresh
     * 
     * @param request refresh token request
     * @return new tokens
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<LoginResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {
        
        log.info("Token refresh request");
        
        LoginResponse response = authenticationService.refreshToken(request);
        
        return ResponseEntity.ok(ApiResponse.success(response, "Token refreshed successfully"));
    }

    /**
     * Logout user by invalidating refresh token
     * 
     * POST /api/v1/auth/logout
     * 
     * @param request refresh token to invalidate
     * @return success message
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @Valid @RequestBody RefreshTokenRequest request) {
        
        log.info("Logout request");
        
        authenticationService.logout(request.getRefreshToken());
        
        return ResponseEntity.ok(ApiResponse.success(null, "Logout successful"));
    }

    /**
     * Get current authenticated user information
     * 
     * GET /api/v1/auth/me
     * 
     * @param authorizationHeader Authorization header with Bearer token
     * @return current user info
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCurrentUser(
            @RequestHeader("Authorization") String authorizationHeader) {
        
        log.info("Get current user request");
        
        String token = extractTokenFromHeader(authorizationHeader);
        User user = authenticationService.getCurrentUser(token);
        
        Map<String, Object> data = new HashMap<>();
        data.put("userId", user.getId());
        data.put("username", user.getUsername());
        data.put("email", user.getEmail());
        data.put("firstName", user.getFirstName());
        data.put("lastName", user.getLastName());
        data.put("role", user.getRole().name());
        data.put("tenantId", user.getTenant().getId());
        data.put("tenantName", user.getTenant().getName());
        data.put("isEnabled", user.getIsEnabled());
        data.put("createdAt", user.getCreatedAt());
        
        return ResponseEntity.ok(ApiResponse.success(data, "User retrieved successfully"));
    }

    /**
     * Change user password
     * 
     * PUT /api/v1/auth/change-password
     * 
     * @param authorizationHeader Authorization header with Bearer token
     * @param request change password request
     * @return success message
     */
    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @RequestHeader("Authorization") String authorizationHeader,
            @Valid @RequestBody ChangePasswordRequest request) {
        
        log.info("Change password request");
        
        String token = extractTokenFromHeader(authorizationHeader);
        UUID userId = jwtTokenProvider.getUserIdFromToken(token);
        
        authenticationService.changePassword(userId, request);
        
        return ResponseEntity.ok(ApiResponse.success(null, "Password changed successfully. Please login again."));
    }

    /**
     * Initiate forgot password process
     * 
     * POST /api/v1/auth/forgot-password
     * 
     * @param request forgot password request
     * @return success message
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        
        log.info("Forgot password request for email: {}", request.getEmail());
        
        passwordService.forgotPassword(request);
        
        return ResponseEntity.ok(ApiResponse.success(null, 
                "If the email exists, a password reset link has been sent"));
    }

    /**
     * Reset password using reset token
     * 
     * POST /api/v1/auth/reset-password
     * 
     * @param request reset password request
     * @return success message
     */
    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        
        log.info("Reset password request");
        
        passwordService.resetPassword(request);
        
        return ResponseEntity.ok(ApiResponse.success(null, "Password reset successfully. Please login."));
    }

    /**
     * Validate password reset token
     * 
     * GET /api/v1/auth/reset-password/validate
     * 
     * @param token reset token
     * @return validation result
     */
    @GetMapping("/reset-password/validate")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> validateResetToken(
            @RequestParam String token) {
        
        log.info("Validate reset token request");
        
        boolean isValid = passwordService.validateResetToken(token);
        
        Map<String, Boolean> data = new HashMap<>();
        data.put("valid", isValid);
        
        return ResponseEntity.ok(ApiResponse.success(data, 
                isValid ? "Token is valid" : "Token is invalid or expired"));
    }

    /**
     * Health check endpoint
     * 
     * GET /api/v1/auth/health
     * 
     * @return health status
     */
    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        Map<String, String> data = new HashMap<>();
        data.put("status", "UP");
        data.put("service", "auth-service");
        
        return ResponseEntity.ok(ApiResponse.success(data, "Service is healthy"));
    }

    /**
     * Extract JWT token from Authorization header
     * 
     * @param authorizationHeader Authorization header
     * @return JWT token
     */
    private String extractTokenFromHeader(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            return authorizationHeader.substring(7);
        }
        throw new IllegalArgumentException("Invalid Authorization header format");
    }
}
