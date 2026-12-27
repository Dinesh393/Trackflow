package com.trackflow.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.dao.UserDAO;
import com.trackflow.dto.ChangePasswordRequest;
import com.trackflow.dto.ProfileUpdateRequest;
import com.trackflow.dto.UserResponse;
import com.trackflow.entity.User;
import com.trackflow.repository.RefreshTokenRepository;

@Service
public class UserService {

    private final UserDAO userDAO;
    private final PasswordEncoder passwordEncoder;

    private final RefreshTokenRepository refreshTokenRepository;

    public UserService(UserDAO userDAO, PasswordEncoder passwordEncoder,
            RefreshTokenRepository refreshTokenRepository) {
        this.userDAO = userDAO;
        this.passwordEncoder = passwordEncoder;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional(readOnly = true)
    public long countActiveSessions() {
        User user = getAuthenticatedUser();

        return refreshTokenRepository.countActive(
                user.getUserId(), user.getTokenVersion(), LocalDateTime.now());
    }

    @Transactional
    public void logoutAllDevices() {
        User user = getAuthenticatedUser();

        // Rejects every access token already issued.
        user.setTokenVersion(user.getTokenVersion() + 1);
        userDAO.updateUser(user);

        refreshTokenRepository.deleteAllByUserId(user.getUserId());
    }

    // Get authenticated user
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof User)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is not authenticated"
            );
        }

        User authenticatedUser = (User) authentication.getPrincipal();

        return userDAO.findById(authenticatedUser.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // Update profile
    @Transactional
    public UserResponse updateProfile(ProfileUpdateRequest request) {

        User user = getAuthenticatedUser();

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setPhone(request.getPhone());
        user.setJobTitle(request.getJobTitle());
        user.setOrganization(request.getOrganization());

        User updatedUser = userDAO.updateUser(user);

        return convertToUserResponse(updatedUser);
    }

    // Change password
    @Transactional
    public void changePassword(ChangePasswordRequest request) {

        User user = getAuthenticatedUser();

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must be different from current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        // Invalidate all previously issued JWTs.
        user.setTokenVersion(user.getTokenVersion() + 1);

        userDAO.updateUser(user);
    }

    // Convert User Entity into UserResponse
    private UserResponse convertToUserResponse(User user) {

        UserResponse response = new UserResponse();

        response.setUserId(user.getUserId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setApplicationStartDate(user.getApplicationStartDate());
        response.setUserType(user.getUserType());
        response.setOrganization(user.getOrganization());
        response.setJobTitle(user.getJobTitle());
        response.setAccountStatus(user.isAccountStatus());
        response.setCreatedAt(user.getCreatedAt());

        return response;
    }
}