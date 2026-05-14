package com.ichiba.identity.presentation.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.util.Set;

/**
 * DTOs for Identity Service — ensures type consistency with frontend.
 */
public class AuthDTO {

    // ==================== Request DTOs ====================

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class RegisterRequest {
        @NotBlank(message = "Username is required")
        @Size(min = 3, max = 50, message = "Username must be 3-50 characters")
        private String username;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String password;

        @NotBlank(message = "Full name is required")
        private String fullName;

        private String phone;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LoginRequest {
        @NotBlank(message = "Username or email is required")
        private String usernameOrEmail;

        @NotBlank(message = "Password is required")
        private String password;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class RefreshTokenRequest {
        @NotBlank(message = "Refresh token is required")
        private String refreshToken;
    }

    // ==================== Response DTOs ====================

    /** Returned after successful login/register — matches frontend AuthResponse type */
    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AuthResponse {
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private long expiresIn;
        private UserProfile user;
    }

    /** User profile data — matches frontend UserProfile type */
    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UserProfile {
        private String id;
        private String username;
        private String email;
        private String fullName;
        private String phone;
        private String avatarUrl;
        private Set<String> roles;
        private String createdAt;
    }
}
