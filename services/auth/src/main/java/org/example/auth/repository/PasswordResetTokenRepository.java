package org.example.auth.repository;

import org.example.auth.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for PasswordResetToken entity
 */
@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {

    /**
     * Find password reset token by token string
     */
    Optional<PasswordResetToken> findByToken(String token);

    /**
     * Find all password reset tokens for a user
     */
    @Query("SELECT prt FROM PasswordResetToken prt WHERE prt.user.id = :userId")
    List<PasswordResetToken> findByUserId(@Param("userId") UUID userId);

    /**
     * Find valid (non-expired, non-used) tokens for a user
     */
    @Query("SELECT prt FROM PasswordResetToken prt WHERE prt.user.id = :userId " +
           "AND prt.expiryDate > :now AND prt.isUsed = false")
    List<PasswordResetToken> findValidTokensByUserId(@Param("userId") UUID userId, @Param("now") LocalDateTime now);

    /**
     * Find valid token by token string
     */
    @Query("SELECT prt FROM PasswordResetToken prt WHERE prt.token = :token " +
           "AND prt.expiryDate > :now AND prt.isUsed = false")
    Optional<PasswordResetToken> findValidToken(@Param("token") String token, @Param("now") LocalDateTime now);

    /**
     * Delete password reset token by token string
     */
    @Modifying
    @Query("DELETE FROM PasswordResetToken prt WHERE prt.token = :token")
    void deleteByToken(@Param("token") String token);

    /**
     * Delete all password reset tokens for a user
     */
    @Modifying
    @Query("DELETE FROM PasswordResetToken prt WHERE prt.user.id = :userId")
    void deleteByUserId(@Param("userId") UUID userId);

    /**
     * Delete expired password reset tokens
     */
    @Modifying
    @Query("DELETE FROM PasswordResetToken prt WHERE prt.expiryDate < :now")
    int deleteExpiredTokens(@Param("now") LocalDateTime now);

    /**
     * Delete used password reset tokens
     */
    @Modifying
    @Query("DELETE FROM PasswordResetToken prt WHERE prt.isUsed = true")
    int deleteUsedTokens();

    /**
     * Check if password reset token exists
     */
    boolean existsByToken(String token);

    /**
     * Count password reset tokens for a user
     */
    @Query("SELECT COUNT(prt) FROM PasswordResetToken prt WHERE prt.user.id = :userId")
    long countByUserId(@Param("userId") UUID userId);

    /**
     * Find expired tokens
     */
    @Query("SELECT prt FROM PasswordResetToken prt WHERE prt.expiryDate < :now AND prt.isUsed = false")
    List<PasswordResetToken> findExpiredTokens(@Param("now") LocalDateTime now);
}
