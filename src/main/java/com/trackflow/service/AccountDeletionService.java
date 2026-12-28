package com.trackflow.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.entity.User;
import com.trackflow.repository.*;

/** Permanently removes a user and everything that belongs to them. */
@Service
public class AccountDeletionService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository users;
    private final TaskRepository tasks;
    private final ActivityRepository activities;
    private final CalendarEventRepository calendarEvents;
    private final ProjectRepository projects;
    private final WorkspaceRepository workspaces;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordResetTokenRepository passwordResetTokens;
    private final EmailVerificationTokenRepository verificationTokens;

    public AccountDeletionService(PasswordEncoder passwordEncoder, UserRepository users,
            TaskRepository tasks, ActivityRepository activities,
            CalendarEventRepository calendarEvents, ProjectRepository projects,
            WorkspaceRepository workspaces, RefreshTokenRepository refreshTokens,
            PasswordResetTokenRepository passwordResetTokens,
            EmailVerificationTokenRepository verificationTokens) {
        this.passwordEncoder = passwordEncoder;
        this.users = users;
        this.tasks = tasks;
        this.activities = activities;
        this.calendarEvents = calendarEvents;
        this.projects = projects;
        this.workspaces = workspaces;
        this.refreshTokens = refreshTokens;
        this.passwordResetTokens = passwordResetTokens;
        this.verificationTokens = verificationTokens;
    }

    // One transaction: either everything is deleted or nothing is.
    @Transactional
    public void deleteCurrentAccount(String password) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !(authentication.getPrincipal() instanceof User principal)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated");
        }

        User user = users.findById(principal.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        // 400, not 401: a 401 would make the frontend treat the session as expired.
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is incorrect");
        }

        int userId = user.getUserId();

        // Children first, so no foreign key is left pointing at a deleted row.
        tasks.deleteAllOfUser(userId);
        activities.deleteAllOfUser(userId);
        calendarEvents.deleteAllOfUser(userId);
        projects.deleteAllOfUser(userId);
        workspaces.deleteAllOfUser(userId);
        refreshTokens.deleteAllByUserId(userId);
        passwordResetTokens.deleteAllOfUser(userId);
        verificationTokens.deleteAllOfUser(userId);
        users.deleteByUserId(userId);
    }
}
