package com.ichiba.identity.application.service;

import com.ichiba.identity.domain.model.RefreshToken;
import com.ichiba.identity.domain.model.User;
import com.ichiba.identity.domain.repository.UserRepository;
import com.ichiba.identity.presentation.dto.AuthDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

/**
 * Core authentication service handling registration, login, token refresh, and profile retrieval.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    /**
     * Register a new user account.
     * Validates uniqueness of username and email, then returns tokens.
     */
    public AuthDTO.AuthResponse register(AuthDTO.RegisterRequest request) {
        log.info("Registering new user: {}", request.getUsername());

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already exists: " + request.getUsername());
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered: " + request.getEmail());
        }

        User user = User.builder()
            .username(request.getUsername())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .fullName(request.getFullName())
            .phone(request.getPhone())
            .build();

        User saved = userRepository.save(user);
        log.info("User registered successfully: {}", saved.getId());

        return buildAuthResponse(saved);
    }

    /**
     * Authenticate user with username/email and password.
     * Returns JWT access token + refresh token on success.
     */
    public AuthDTO.AuthResponse login(AuthDTO.LoginRequest request) {
        log.info("Login attempt for: {}", request.getUsernameOrEmail());

        // Find user by username OR email
        User user = userRepository.findByUsername(request.getUsernameOrEmail())
            .or(() -> userRepository.findByEmail(request.getUsernameOrEmail()))
            .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        if (!user.getActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid credentials");
        }

        log.info("User logged in successfully: {}", user.getUsername());
        return buildAuthResponse(user);
    }

    /**
     * Refresh the access token using a valid refresh token.
     * This is the key mechanism for maintaining user sessions without re-login.
     */
    public AuthDTO.AuthResponse refreshToken(AuthDTO.RefreshTokenRequest request) {
        RefreshToken refreshToken = jwtService.validateRefreshToken(request.getRefreshToken());
        User user = refreshToken.getUser();

        // Generate new access token (refresh token stays the same until expiry)
        String newAccessToken = jwtService.generateAccessToken(user);

        return AuthDTO.AuthResponse.builder()
            .accessToken(newAccessToken)
            .refreshToken(refreshToken.getToken())
            .tokenType("Bearer")
            .expiresIn(jwtService.getAccessTokenExpiration())
            .user(mapToProfile(user))
            .build();
    }

    /**
     * Logout — revoke all refresh tokens for the user.
     */
    public void logout(String userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        jwtService.revokeAllUserTokens(user);
        log.info("User logged out: {}", user.getUsername());
    }

    /**
     * Get user profile by ID.
     */
    @Transactional(readOnly = true)
    public AuthDTO.UserProfile getProfile(String userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return mapToProfile(user);
    }

    // ==================== Private Helpers ====================

    private AuthDTO.AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        RefreshToken refreshToken = jwtService.createRefreshToken(user);

        return AuthDTO.AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken.getToken())
            .tokenType("Bearer")
            .expiresIn(jwtService.getAccessTokenExpiration())
            .user(mapToProfile(user))
            .build();
    }

    private AuthDTO.UserProfile mapToProfile(User user) {
        return AuthDTO.UserProfile.builder()
            .id(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .fullName(user.getFullName())
            .phone(user.getPhone())
            .avatarUrl(user.getAvatarUrl())
            .roles(user.getRoles().stream().map(Enum::name).collect(Collectors.toSet()))
            .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
            .build();
    }
}
