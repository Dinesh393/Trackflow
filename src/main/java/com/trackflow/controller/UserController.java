package com.trackflow.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.ChangePasswordRequest;
import com.trackflow.dto.DeleteAccountRequest;
import com.trackflow.dto.ProfileUpdateRequest;
import com.trackflow.dto.UserResponse;
import com.trackflow.service.AccountDeletionService;
import com.trackflow.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    private final AccountDeletionService accountDeletionService;

    @Value("${trackflow.refresh-token.cookie-secure:true}")
    private boolean secureCookie;

    @Value("${trackflow.refresh-token.cookie-same-site:Lax}")
    private String cookieSameSite;

    public UserController(UserService userService,
            AccountDeletionService accountDeletionService) {
        this.userService = userService;
        this.accountDeletionService = accountDeletionService;
    }

    // Permanently delete the signed-in account. POST so the password travels
    // in the body through any proxy.
    @PostMapping("/delete-account")
    public ResponseEntity<Map<String, String>> deleteAccount(
            @Valid @RequestBody DeleteAccountRequest request) {

        accountDeletionService.deleteCurrentAccount(request.getPassword());

        // Remove the refresh cookie (same name and path as AuthController sets).
        ResponseCookie expired = ResponseCookie.from("TF_REFRESH", "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite(cookieSameSite)
                .path("/api/auth")
                .maxAge(0)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, expired.toString())
                .body(Map.of("message", "Your account has been deleted"));
    }

    // Update profile
    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request) {

        UserResponse response = userService.updateProfile(request);

        return ResponseEntity.ok(response);
    }

    // Number of devices with a live refresh session
    @GetMapping("/sessions")
    public ResponseEntity<Map<String, Long>> sessions() {

        return ResponseEntity.ok(
                Map.of("activeSessions", userService.countActiveSessions())
        );
    }

    // Sign out every device, including this one
    @PostMapping("/logout-all")
    public ResponseEntity<Map<String, String>> logoutAll() {

        userService.logoutAllDevices();

        return ResponseEntity.ok(
                Map.of("message", "Signed out of all devices")
        );
    }

    // Change password
    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) {

        userService.changePassword(request);

        return ResponseEntity.ok(
                Map.of("message", "Password changed successfully")
        );
    }
}