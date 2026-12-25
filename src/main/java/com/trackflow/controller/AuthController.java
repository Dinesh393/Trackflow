
package com.trackflow.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.trackflow.dto.AuthResponse;
import com.trackflow.dto.LoginRequest;
import com.trackflow.dto.RegisterRequest;
import com.trackflow.dto.RegistrationResponse;
import com.trackflow.dto.ForgotPasswordRequest;
import com.trackflow.dto.ResetPasswordRequest;

import com.trackflow.service.AuthService;
import com.trackflow.service.EmailVerificationService;
import com.trackflow.service.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final EmailVerificationService emailVerificationService;
    private final PasswordResetService passwordResetService;

    public AuthController(
            AuthService authService,
            EmailVerificationService emailVerificationService,
            PasswordResetService passwordResetService) {

        this.authService = authService;
        this.emailVerificationService = emailVerificationService;
        this.passwordResetService = passwordResetService;
    }

    // Register
    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        RegistrationResponse response =
                authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Login
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }

    // Verify email
    @GetMapping("/verify-email")
    public ResponseEntity<RegistrationResponse> verifyEmail(
            @RequestParam String token) {

        emailVerificationService.verifyEmail(token);

        return ResponseEntity.ok(
                new RegistrationResponse(
                        "Your email has been successfully verified. You can now log in.",
                        null
                )
        );
    }

    // Resend verification email
    @PostMapping("/resend-verification")
    public ResponseEntity<RegistrationResponse> resendVerification(
            @RequestParam String email) {

        emailVerificationService.resendVerificationEmail(email);

        return ResponseEntity.ok(
                new RegistrationResponse(
                        "If the account exists and requires verification, a verification email will be sent.",
                        email
                )
        );
    }

    // Forgot password
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        passwordResetService.forgotPassword(
                request.getEmail()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "If an eligible account exists with that email, a password reset link will be sent."
                )
        );
    }

    // Reset password
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        passwordResetService.resetPassword(
                request.getToken(),
                request.getNewPassword()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Your password has been reset successfully. You can now log in."
                )
        );
    }
}
