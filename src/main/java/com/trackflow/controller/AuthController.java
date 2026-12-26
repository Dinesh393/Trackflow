package com.trackflow.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.trackflow.dto.AuthResponse;
import com.trackflow.dto.LoginRequest;
import com.trackflow.dto.RegisterRequest;
import com.trackflow.dto.RegistrationResponse;
import com.trackflow.dto.ForgotPasswordRequest;
import com.trackflow.dto.ResetPasswordRequest;
import com.trackflow.entity.User;
import com.trackflow.service.AuthService;
import com.trackflow.service.EmailVerificationService;
import com.trackflow.service.PasswordResetService;
import com.trackflow.service.RefreshTokenService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String REFRESH_COOKIE = "TF_REFRESH";
    private static final long REFRESH_COOKIE_SECONDS = 7L * 24 * 60 * 60;

    private final AuthService authService;
    private final EmailVerificationService emailVerificationService;
    private final PasswordResetService passwordResetService;
    private final RefreshTokenService refreshTokenService;

    @Value("${trackflow.refresh-token.cookie-secure:true}")
    private boolean secureCookie;

    public AuthController(AuthService authService,
            EmailVerificationService emailVerificationService,
            PasswordResetService passwordResetService,
            RefreshTokenService refreshTokenService) {
        this.authService = authService;
        this.emailVerificationService = emailVerificationService;
        this.passwordResetService = passwordResetService;
        this.refreshTokenService = refreshTokenService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(@Valid @RequestBody RegisterRequest request) {
        RegistrationResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        String refreshToken = refreshTokenService.issueForEmail(response.getUser().getEmail());
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie(refreshToken, REFRESH_COOKIE_SECONDS).toString())
                .body(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
        String rotatedToken = refreshTokenService.rotate(refreshToken);
        User user = refreshTokenService.findUserForIssuedToken(rotatedToken);
        AuthResponse response = authService.createAuthResponse(user);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie(rotatedToken, REFRESH_COOKIE_SECONDS).toString())
                .body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
        refreshTokenService.revoke(refreshToken);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", 0).toString())
                .body(Map.of("message", "Logged out successfully."));
    }

    @GetMapping("/verify-email")
    public ResponseEntity<RegistrationResponse> verifyEmail(@RequestParam String token) {
        emailVerificationService.verifyEmail(token);
        return ResponseEntity.ok(new RegistrationResponse(
                "Your email has been successfully verified. You can now log in.", null));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<RegistrationResponse> resendVerification(@RequestParam String email) {
        emailVerificationService.resendVerificationEmail(email);
        return ResponseEntity.ok(new RegistrationResponse(
                "If the account exists and requires verification, a verification email will be sent.", email));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.forgotPassword(request.getEmail());
        return ResponseEntity.ok(Map.of("message",
                "If an eligible account exists with that email, a password reset link will be sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request.getToken(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Your password has been reset successfully. You can now log in."));
    }

    private ResponseCookie refreshCookie(String value, long maxAgeSeconds) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite(secureCookie ? "None" : "Lax")
                .path("/api/auth")
                .maxAge(maxAgeSeconds)
                .build();
    }
}
