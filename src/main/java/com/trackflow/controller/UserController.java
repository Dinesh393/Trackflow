package com.trackflow.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.ChangePasswordRequest;
import com.trackflow.dto.ProfileUpdateRequest;
import com.trackflow.dto.UserResponse;
import com.trackflow.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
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