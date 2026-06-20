package org.example.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.config.JwtProperties;
import org.example.auth.entity.RefreshToken;
import org.example.auth.entity.User;
import org.example.auth.repository.RefreshTokenRepository;
import org.example.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Refresh Token Service
 * 
 * Manages refresh tokens for JWT authentication.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtProperties jwtProperties;

    /**
     * Create refresh token for user
     * 
     * @param user user
     * @param token JWT refresh token string
     * @return created RefreshToken entity
     */
    @Transactional
    public RefreshToken createRefreshToken(User user, String token) {
        LocalDateTime expiryDate = LocalDateTime.now()
                .plusSeconds(jwtProperties.getRefreshExpiration() / 1000);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(token)
                .expiryDate(expiryDate)
                .build();

        RefreshToken savedToken = refreshTokenRepository.save(refreshToken);
        log.info("Created refresh token for user: {}", user.getUsername());

        return savedToken;
    }

    /**
     * Find refresh token by token string
     * 
     * @param token refresh token string
     * @return RefreshToken entity
     * @throws ResourceNotFoundException if token not found
     */
    @Transactional(readOnly = true)
    public RefreshToken findByToken(String token) {
        return refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Refresh token not found"));
    }

    /**
     * Verify refresh token is not expired
     * 
     * @param token refresh token entity
     * @return verified token
     * @throws RuntimeException if token is expired
     */
    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.isExpired()) {
            refreshTokenRepository.delete(token);
            log.warn("Refresh token expired and deleted for user: {}", token.getUser().getUsername());
            throw new RuntimeException("Refresh token was expired. Please make a new login request");
        }
        return token;
    }

    /**
     * Delete refresh token by token string
     * 
     * @param token refresh token string
     */
    @Transactional
    public void deleteByToken(String token) {
        refreshTokenRepository.deleteByToken(token);
        log.info("Deleted refresh token");
    }

    /**
     * Delete all refresh tokens for a user
     * 
     * @param userId user ID
     */
    @Transactional
    public void deleteByUserId(UUID userId) {
        refreshTokenRepository.deleteByUserId(userId);
        log.info("Deleted all refresh tokens for user ID: {}", userId);
    }

    /**
     * Clean up expired refresh tokens
     * 
     * @return number of deleted tokens
     */
    @Transactional
    public int deleteExpiredTokens() {
        int deletedCount = refreshTokenRepository.deleteExpiredTokens(LocalDateTime.now());
        log.info("Deleted {} expired refresh tokens", deletedCount);
        return deletedCount;
    }

    /**
     * Check if refresh token exists
     * 
     * @param token refresh token string
     * @return true if exists, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean existsByToken(String token) {
        return refreshTokenRepository.existsByToken(token);
    }
}
