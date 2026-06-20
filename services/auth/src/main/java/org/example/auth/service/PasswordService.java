package org.example.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.config.JwtProperties;
import org.example.auth.dto.ForgotPasswordRequest;
import org.example.auth.dto.ResetPasswordRequest;
import org.example.auth.entity.PasswordResetToken;
import org.example.auth.entity.User;
import org.example.auth.repository.PasswordResetTokenRepository;
import org.example.auth.repository.UserRepository;
import org.example.common.exception.ResourceNotFoundException;
import org.example.common.exception.ValidationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Password Service
 * 
 * Handles password reset functionality with token generation and validation.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProperties jwtProperties;
    // TODO: Inject email service when available
    // private final EmailService emailService;

    /**
     * Initiate forgot password process
     * 
     * @param request forgot password request
     */
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        // Find user by email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        // Check if user is enabled
        if (!user.getIsEnabled()) {
            throw new ValidationException("User account is disabled");
        }

        // Generate reset token
        String resetToken = generateResetToken();
        LocalDateTime expiryDate = LocalDateTime.now()
                .plusSeconds(jwtProperties.getPasswordResetExpiration() / 1000);

        // Create password reset token
        PasswordResetToken passwordResetToken = PasswordResetToken.builder()
                .user(user)
                .token(resetToken)
                .expiryDate(expiryDate)
                .isUsed(false)
                .build();

        passwordResetTokenRepository.save(passwordResetToken);

        // TODO: Send reset email
        // String resetLink = "http://localhost:4200/reset-password?token=" + resetToken;
        // emailService.sendPasswordResetEmail(user.getEmail(), user.getUsername(), resetLink);

        log.info("Password reset token generated for user: {}", user.getUsername());
        log.debug("Reset token (for development): {}", resetToken);
    }

    /**
     * Reset password using reset token
     * 
     * @param request reset password request
     */
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        // Find token
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new ValidationException("Invalid or expired reset token"));

        // Validate token
        if (!resetToken.isValid()) {
            throw new ValidationException("Invalid or expired reset token");
        }

        User user = resetToken.getUser();

        // Check if user is enabled
        if (!user.getIsEnabled()) {
            throw new ValidationException("User account is disabled");
        }

        // Update password
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Mark token as used
        resetToken.setIsUsed(true);
        passwordResetTokenRepository.save(resetToken);

        log.info("Password reset successfully for user: {}", user.getUsername());
    }

    /**
     * Validate reset token
     * 
     * @param token reset token
     * @return true if valid, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean validateResetToken(String token) {
        return passwordResetTokenRepository.findValidToken(token, LocalDateTime.now())
                .isPresent();
    }

    /**
     * Clean up expired and used password reset tokens
     * 
     * @return number of deleted tokens
     */
    @Transactional
    public int cleanupExpiredTokens() {
        int expiredCount = passwordResetTokenRepository.deleteExpiredTokens(LocalDateTime.now());
        int usedCount = passwordResetTokenRepository.deleteUsedTokens();
        int totalDeleted = expiredCount + usedCount;
        log.info("Deleted {} expired and {} used password reset tokens", expiredCount, usedCount);
        return totalDeleted;
    }

    /**
     * Generate random reset token
     * 
     * @return reset token string
     */
    private String generateResetToken() {
        return UUID.randomUUID().toString().replace("-", "") + 
               UUID.randomUUID().toString().replace("-", "");
    }
}
