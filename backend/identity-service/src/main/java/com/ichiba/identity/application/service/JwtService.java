package com.ichiba.identity.application.service;

import com.ichiba.identity.domain.model.RefreshToken;
import com.ichiba.identity.domain.model.User;
import com.ichiba.identity.domain.repository.RefreshTokenRepository;
import com.ichiba.identity.domain.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Handles JWT access token generation and refresh token management.
 * 
 * Access tokens are short-lived (15 min) and stateless.
 * Refresh tokens are long-lived (7 days) and stored in DB for revocation.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class JwtService {

    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.access-token-expiration:900000}")      // 15 minutes
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration:604800000}")   // 7 days
    private long refreshTokenExpiration;

    /**
     * Generate a short-lived JWT access token containing user claims.
     */
    public String generateAccessToken(User user) {
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        Instant now = Instant.now();

        String roles = user.getRoles().stream()
            .map(Enum::name)
            .collect(Collectors.joining(","));

        return Jwts.builder()
            .subject(user.getId())
            .claim("username", user.getUsername())
            .claim("email", user.getEmail())
            .claim("roles", roles)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plus(accessTokenExpiration, ChronoUnit.MILLIS)))
            .signWith(key)
            .compact();
    }

    /**
     * Create a new refresh token and persist it to the database.
     * Supports multi-device login (multiple active refresh tokens per user).
     */
    @Transactional
    public RefreshToken createRefreshToken(User user) {
        RefreshToken refreshToken = RefreshToken.builder()
            .token(UUID.randomUUID().toString())
            .user(user)
            .expiryDate(Instant.now().plus(refreshTokenExpiration, ChronoUnit.MILLIS))
            .revoked(false)
            .build();

        return refreshTokenRepository.save(refreshToken);
    }

    /**
     * Validate a refresh token — checks existence, expiry, and revocation.
     */
    @Transactional(readOnly = true)
    public RefreshToken validateRefreshToken(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
            .orElseThrow(() -> new RuntimeException("Refresh token not found"));

        if (refreshToken.getRevoked()) {
            throw new RuntimeException("Refresh token has been revoked");
        }

        if (refreshToken.isExpired()) {
            refreshTokenRepository.delete(refreshToken);
            throw new RuntimeException("Refresh token has expired");
        }

        return refreshToken;
    }

    /**
     * Revoke all refresh tokens for a user (e.g., on password change or logout-all).
     */
    @Transactional
    public void revokeAllUserTokens(User user) {
        refreshTokenRepository.deleteByUser(user);
        log.info("Revoked all refresh tokens for user: {}", user.getUsername());
    }

    public long getAccessTokenExpiration() {
        return accessTokenExpiration;
    }
}
