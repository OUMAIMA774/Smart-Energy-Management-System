package org.example.auth.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * JWT Configuration Properties
 * 
 * Binds JWT configuration from application.yml to this class.
 */
@Configuration
@ConfigurationProperties(prefix = "jwt")
@Getter
@Setter
public class JwtProperties {

    /**
     * Secret key for HS256 signing (development only)
     */
    private String secret;

    /**
     * Access token expiration in milliseconds (default: 24 hours)
     */
    private Long expiration = 86400000L; // 24 hours

    /**
     * Refresh token expiration in milliseconds (default: 7 days)
     */
    private Long refreshExpiration = 604800000L; // 7 days

    /**
     * Password reset token expiration in milliseconds (default: 1 hour)
     */
    private Long passwordResetExpiration = 3600000L; // 1 hour

    /**
     * Issuer claim for JWT tokens
     */
    private String issuer = "smart-energy-auth-service";

    /**
     * Whether to use RSA signing (production mode)
     */
    private Boolean useRsa = false;

    /**
     * RSA private key path (for RSA-256 signing)
     */
    private String rsaPrivateKey;

    /**
     * RSA public key path (for RSA-256 verification)
     */
    private String rsaPublicKey;
}
