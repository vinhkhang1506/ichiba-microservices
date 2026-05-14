package com.scalecommerce.gateway.controller;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * Simplified Auth controller for demonstration purposes.
 * In production, this would be a separate Auth Service with proper user management.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expiration:86400000}")
    private long jwtExpiration;

    record LoginRequest(String username, String password) {}

    record RegisterRequest(String username, String password, String email) {}

    @PostMapping("/login")
    public Mono<ResponseEntity<Map<String, Object>>> login(@RequestBody LoginRequest request) {
        // Simplified authentication — in production, validate against user database
        if ("admin".equals(request.username()) && "admin123".equals(request.password())) {
            String token = generateToken(request.username(), List.of("ROLE_ADMIN", "ROLE_USER"));
            return Mono.just(ResponseEntity.ok(Map.of(
                "token", token,
                "type", "Bearer",
                "username", request.username(),
                "roles", List.of("ROLE_ADMIN", "ROLE_USER"),
                "expiresIn", jwtExpiration
            )));
        } else if ("user".equals(request.username()) && "user123".equals(request.password())) {
            String token = generateToken(request.username(), List.of("ROLE_USER"));
            return Mono.just(ResponseEntity.ok(Map.of(
                "token", token,
                "type", "Bearer",
                "username", request.username(),
                "roles", List.of("ROLE_USER"),
                "expiresIn", jwtExpiration
            )));
        }

        return Mono.just(ResponseEntity.status(401).body(Map.of(
            "error", "UNAUTHORIZED",
            "message", "Invalid username or password"
        )));
    }

    @PostMapping("/register")
    public Mono<ResponseEntity<Map<String, Object>>> register(@RequestBody RegisterRequest request) {
        // Simplified registration — in production, save to database
        String token = generateToken(request.username(), List.of("ROLE_USER"));
        return Mono.just(ResponseEntity.ok(Map.of(
            "message", "User registered successfully",
            "token", token,
            "type", "Bearer",
            "username", request.username()
        )));
    }

    private String generateToken(String username, List<String> roles) {
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        Instant now = Instant.now();

        return Jwts.builder()
            .subject(username)
            .claim("roles", roles)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plus(jwtExpiration, ChronoUnit.MILLIS)))
            .signWith(key)
            .compact();
    }
}
