package org.example.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.config.JwtProperties;
import org.example.auth.dto.*;
import org.example.auth.entity.RefreshToken;
import org.example.auth.entity.Tenant;
import org.example.auth.entity.User;
import org.example.auth.repository.TenantRepository;
import org.example.auth.repository.UserRepository;
import org.example.auth.security.JwtTokenProvider;
import org.example.common.exception.ResourceNotFoundException;
import org.example.common.exception.ValidationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Authentication Service
 * 
 * Handles user authentication, registration, login, logout, and token refresh.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthenticationService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final RefreshTokenService refreshTokenService;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final JwtProperties jwtProperties;

    /**
     * Register a new user
     * 
     * @param request registration request
     * @return created user
     */
    @Transactional
    public User register(RegisterRequest request) {
        // Validate username and email uniqueness
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ValidationException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("Email already exists");
        }

        // Find tenant
        Tenant tenant = tenantRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        if (!tenant.getIsActive()) {
            throw new ValidationException("Tenant is not active");
        }

        // Create user
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(request.getRole())
                .tenant(tenant)
                .isEnabled(true)
                .build();

        User savedUser = userRepository.save(user);
        log.info("User registered successfully: {}", savedUser.getUsername());

        return savedUser;
    }

    /**
     * Authenticate user and generate tokens
     * 
     * @param request login request
     * @return login response with tokens
     */
    @Transactional
    public LoginResponse login(LoginRequest request) {
        // Find user by username or email
        User user = userRepository.findByUsernameOrEmail(request.getUsernameOrEmail())
                .orElseThrow(() -> new ValidationException("Invalid username/email or password"));

        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            log.warn("Failed login attempt for user: {}", request.getUsernameOrEmail());
            throw new ValidationException("Invalid username/email or password");
        }

        // Check if user is enabled
        if (!user.getIsEnabled()) {
            throw new ValidationException("User account is disabled");
        }

        // Check if tenant is active
        if (!user.getTenant().getIsActive()) {
            throw new ValidationException("Tenant is not active");
        }

        // Generate tokens
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshTokenStr = jwtTokenProvider.generateRefreshToken(user);

        // Save refresh token
        refreshTokenService.createRefreshToken(user, refreshTokenStr);

        log.info("User logged in successfully: {}", user.getUsername());

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .tokenType("Bearer")
                .expiresIn(jwtProperties.getExpiration())
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .tenantId(user.getTenant().getId())
                .tenantName(user.getTenant().getName())
                .build();
    }

    /**
     * Refresh access token using refresh token
     * 
     * @param request refresh token request
     * @return new login response with tokens
     */
    @Transactional
    public LoginResponse refreshToken(RefreshTokenRequest request) {
        String refreshTokenStr = request.getRefreshToken();

        // Validate refresh token format
        if (!jwtTokenProvider.validateToken(refreshTokenStr)) {
            throw new ValidationException("Invalid refresh token");
        }

        // Verify token type
        String tokenType = jwtTokenProvider.getTokenTypeFromToken(refreshTokenStr);
        if (!"refresh".equals(tokenType)) {
            throw new ValidationException("Token is not a refresh token");
        }

        // Find and verify refresh token
        RefreshToken refreshToken = refreshTokenService.findByToken(refreshTokenStr);
        refreshTokenService.verifyExpiration(refreshToken);

        User user = refreshToken.getUser();

        // Check if user is enabled
        if (!user.getIsEnabled()) {
            throw new ValidationException("User account is disabled");
        }

        // Generate new tokens
        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(user);

        // Delete old refresh token and save new one
        refreshTokenService.deleteByToken(refreshTokenStr);
        refreshTokenService.createRefreshToken(user, newRefreshToken);

        log.info("Token refreshed successfully for user: {}", user.getUsername());

        return LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtProperties.getExpiration())
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .tenantId(user.getTenant().getId())
                .tenantName(user.getTenant().getName())
                .build();
    }

    /**
     * Logout user by invalidating refresh token
     * 
     * @param refreshToken refresh token to invalidate
     */
    @Transactional
    public void logout(String refreshToken) {
        if (refreshToken != null && refreshTokenService.existsByToken(refreshToken)) {
            refreshTokenService.deleteByToken(refreshToken);
            log.info("User logged out successfully");
        }
    }

    /**
     * Logout all sessions for a user
     * 
     * @param userId user ID
     */
    @Transactional
    public void logoutAllSessions(UUID userId) {
        refreshTokenService.deleteByUserId(userId);
        log.info("All sessions logged out for user ID: {}", userId);
    }

    /**
     * Get current authenticated user by token
     * 
     * @param token access token
     * @return user
     */
    @Transactional(readOnly = true)
    public User getCurrentUser(String token) {
        if (!jwtTokenProvider.validateToken(token)) {
            throw new ValidationException("Invalid token");
        }

        UUID userId = jwtTokenProvider.getUserIdFromToken(token);
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    /**
     * Change user password
     * 
     * @param userId user ID
     * @param request change password request
     */
    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new ValidationException("Current password is incorrect");
        }

        // Validate new password is different
        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new ValidationException("New password must be different from current password");
        }

        // Update password
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Invalidate all existing sessions
        logoutAllSessions(userId);

        log.info("Password changed successfully for user: {}", user.getUsername());
    }
}
