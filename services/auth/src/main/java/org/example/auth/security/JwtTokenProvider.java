package org.example.auth.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.config.JwtProperties;
import org.example.auth.entity.User;
import org.example.common.enums.UserRole;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * JWT Token Provider
 * 
 * Handles JWT token generation, validation, and claims extraction.
 * Supports both HS256 (development) and RS256 (production) signing algorithms.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtTokenProvider {

    private final JwtProperties jwtProperties;

    /**
     * Generate access token for authenticated user
     * 
     * @param user authenticated user
     * @return JWT access token
     */
    public String generateAccessToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId().toString());
        claims.put("username", user.getUsername());
        claims.put("email", user.getEmail());
        claims.put("role", user.getRole().name());
        claims.put("tenantId", user.getTenant().getId().toString());
        claims.put("tenantName", user.getTenant().getName());
        claims.put("type", "access");

        return generateToken(claims, user.getUsername(), jwtProperties.getExpiration());
    }

    /**
     * Generate refresh token for user
     * 
     * @param user authenticated user
     * @return JWT refresh token
     */
    public String generateRefreshToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId().toString());
        claims.put("username", user.getUsername());
        claims.put("type", "refresh");

        return generateToken(claims, user.getUsername(), jwtProperties.getRefreshExpiration());
    }

    /**
     * Generate JWT token with claims
     * 
     * @param claims token claims
     * @param subject token subject (username)
     * @param expirationMs expiration in milliseconds
     * @return JWT token string
     */
    private String generateToken(Map<String, Object> claims, String subject, Long expirationMs) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        JwtBuilder builder = Jwts.builder()
                .claims(claims)
                .subject(subject)
                .issuedAt(now)
                .expiration(expiryDate)
                .issuer(jwtProperties.getIssuer())
                .id(UUID.randomUUID().toString());

        if (jwtProperties.getUseRsa()) {
            try {
                PrivateKey privateKey = loadPrivateKey(jwtProperties.getRsaPrivateKey());
                return builder.signWith(privateKey, Jwts.SIG.RS256).compact();
            } catch (Exception e) {
                log.error("Failed to sign token with RSA private key", e);
                throw new RuntimeException("Failed to generate RSA-signed token", e);
            }
        } else {
            SecretKey key = Keys.hmacShaKeyFor(jwtProperties.getSecret().getBytes(StandardCharsets.UTF_8));
            return builder.signWith(key, Jwts.SIG.HS256).compact();
        }
    }

    /**
     * Validate JWT token
     * 
     * @param token JWT token
     * @return true if valid, false otherwise
     */
    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (SignatureException ex) {
            log.error("Invalid JWT signature: {}", ex.getMessage());
        } catch (MalformedJwtException ex) {
            log.error("Invalid JWT token: {}", ex.getMessage());
        } catch (ExpiredJwtException ex) {
            log.error("Expired JWT token: {}", ex.getMessage());
        } catch (UnsupportedJwtException ex) {
            log.error("Unsupported JWT token: {}", ex.getMessage());
        } catch (IllegalArgumentException ex) {
            log.error("JWT claims string is empty: {}", ex.getMessage());
        } catch (Exception ex) {
            log.error("JWT validation error: {}", ex.getMessage());
        }
        return false;
    }

    /**
     * Get username from JWT token
     * 
     * @param token JWT token
     * @return username
     */
    public String getUsernameFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        return claims.getSubject();
    }

    /**
     * Get user ID from JWT token
     * 
     * @param token JWT token
     * @return user ID as UUID
     */
    public UUID getUserIdFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        String userIdStr = claims.get("userId", String.class);
        return UUID.fromString(userIdStr);
    }

    /**
     * Get tenant ID from JWT token
     * 
     * @param token JWT token
     * @return tenant ID as UUID
     */
    public UUID getTenantIdFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        String tenantIdStr = claims.get("tenantId", String.class);
        return UUID.fromString(tenantIdStr);
    }

    /**
     * Get user role from JWT token
     * 
     * @param token JWT token
     * @return user role
     */
    public UserRole getRoleFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        String roleStr = claims.get("role", String.class);
        return UserRole.valueOf(roleStr);
    }

    /**
     * Get token type from JWT token
     * 
     * @param token JWT token
     * @return token type (access/refresh)
     */
    public String getTokenTypeFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        return claims.get("type", String.class);
    }

    /**
     * Check if token is a service token (for inter-service communication)
     * 
     * @param token JWT token
     * @return true if service token, false otherwise
     */
    public boolean isServiceToken(String token) {
        try {
            Claims claims = getClaimsFromToken(token);
            String type = claims.get("type", String.class);
            return "SERVICE_TOKEN".equals(type);
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Check if token is expired
     * 
     * @param token JWT token
     * @return true if expired, false otherwise
     */
    public boolean isTokenExpired(String token) {
        try {
            Claims claims = getClaimsFromToken(token);
            return claims.getExpiration().before(new Date());
        } catch (ExpiredJwtException ex) {
            return true;
        }
    }

    /**
     * Get expiration date from token
     * 
     * @param token JWT token
     * @return expiration date
     */
    public Date getExpirationDateFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        return claims.getExpiration();
    }

    /**
     * Extract all claims from token
     * 
     * @param token JWT token
     * @return claims
     */
    private Claims getClaimsFromToken(String token) {
        return parseToken(token).getPayload();
    }

    /**
     * Parse and verify JWT token
     * 
     * @param token JWT token
     * @return parsed JWT
     */
    private Jws<Claims> parseToken(String token) {
        JwtParserBuilder parserBuilder = Jwts.parser();

        if (jwtProperties.getUseRsa()) {
            try {
                PublicKey publicKey = loadPublicKey(jwtProperties.getRsaPublicKey());
                parserBuilder.verifyWith(publicKey);
            } catch (Exception e) {
                log.error("Failed to load RSA public key", e);
                throw new RuntimeException("Failed to parse RSA-signed token", e);
            }
        } else {
            SecretKey key = Keys.hmacShaKeyFor(jwtProperties.getSecret().getBytes(StandardCharsets.UTF_8));
            parserBuilder.verifyWith(key);
        }

        return parserBuilder.build().parseSignedClaims(token);
    }

    /**
     * Load RSA private key from Base64 encoded string
     * 
     * @param privateKeyStr Base64 encoded private key
     * @return PrivateKey instance
     */
    private PrivateKey loadPrivateKey(String privateKeyStr) throws Exception {
        String privateKeyPEM = privateKeyStr
                .replace("-----BEGIN PRIVATE KEY-----", "")
                .replace("-----END PRIVATE KEY-----", "")
                .replaceAll("\\s", "");

        byte[] decoded = Base64.getDecoder().decode(privateKeyPEM);
        PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(decoded);
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");
        return keyFactory.generatePrivate(keySpec);
    }

    /**
     * Load RSA public key from Base64 encoded string
     * 
     * @param publicKeyStr Base64 encoded public key
     * @return PublicKey instance
     */
    private PublicKey loadPublicKey(String publicKeyStr) throws Exception {
        String publicKeyPEM = publicKeyStr
                .replace("-----BEGIN PUBLIC KEY-----", "")
                .replace("-----END PUBLIC KEY-----", "")
                .replaceAll("\\s", "");

        byte[] decoded = Base64.getDecoder().decode(publicKeyPEM);
        X509EncodedKeySpec keySpec = new X509EncodedKeySpec(decoded);
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");
        return keyFactory.generatePublic(keySpec);
    }
}
