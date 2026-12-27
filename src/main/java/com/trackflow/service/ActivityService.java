package com.trackflow.service;

import com.trackflow.dao.WorkspaceDAO;
import com.trackflow.entity.Workspace;
import com.trackflow.entity.WorkspaceMode;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.dao.ActivityDAO;
import com.trackflow.dto.ActivityRequest;
import com.trackflow.dto.ActivityResponse;
import com.trackflow.entity.Activity;
import com.trackflow.entity.User;

@Service
@Transactional
public class ActivityService {

    /** Days before today on which a log may still be created (today is also allowed). */
    static final int BACKDATE_DAYS = 15;

    private final ActivityDAO activityDAO;

    @Value("${trackflow.timezone:Asia/Kolkata}")
    private String defaultTimeZone;

    private final WorkspaceDAO workspaceDAO;

    public ActivityService(ActivityDAO activityDAO, WorkspaceDAO workspaceDAO) {
        this.workspaceDAO = workspaceDAO;
        this.activityDAO = activityDAO;
    }

    // Get authenticated user
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User)) {

            throw new IllegalStateException("User is not authenticated");
        }

        return (User) authentication.getPrincipal();
    }

    // Convert Entity to Response DTO
    private ActivityResponse convertToResponse(Activity activity) {

        ActivityResponse response = new ActivityResponse(
                activity.getActivityId(),
                activity.getTitle(),
                activity.getDescription(),
                activity.getActivityDate(),
                activity.getNotes(),
                activity.getCreatedAt(),
                activity.getUpdatedAt()
        );
        Workspace workspace = activity.getWorkspace();
        if (workspace != null) {
            response.setWorkspace(
                    workspace.getWorkspaceId(), workspace.getWorkspaceName());
        }
        return response;
    }

    // Apply request data to Activity
    private void updateActivityFields(
            Activity activity,
            ActivityRequest request) {

        activity.setTitle(request.getTitle());
        activity.setDescription(request.getDescription());
        activity.setActivityDate(request.getActivityDate());
        activity.setNotes(request.getNotes());
    }

    // Rejects future dates and dates older than the back-dating window.
    private void validateActivityDate(ActivityRequest request) {

        String zone = request.getTimeZone();
        if (zone == null || zone.isBlank()) {
            zone = defaultTimeZone;
        }

        LocalDate today;
        try {
            today = LocalDate.now(ZoneId.of(zone));
        } catch (DateTimeException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid time zone");
        }

        LocalDate date = request.getActivityDate();

        if (date.isAfter(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Future dates are not allowed.");
        }

        if (date.isBefore(today.minusDays(BACKDATE_DAYS))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Logs can only be added for today and the previous "
                            + BACKDATE_DAYS + " days.");
        }
    }

    // Create Daily Log
    public ActivityResponse createActivity(ActivityRequest request) {

        User user = getAuthenticatedUser();

        validateActivityDate(request);

        Activity activity = new Activity();

        updateActivityFields(activity, request);
        activity.setUser(user);
        if (request.getWorkspaceId() != null) {
            activity.setWorkspace(
                    getDailyWorkspace(request.getWorkspaceId(), user));
        }

        Activity savedActivity = activityDAO.saveActivity(activity);

        return convertToResponse(savedActivity);
    }

    // Get All Daily Logs
    @Transactional(readOnly = true)
    public List<ActivityResponse> getAllActivities() {

        User user = getAuthenticatedUser();

        return activityDAO
                .getActivitiesByUserId(user.getUserId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get Daily Log By ID
    @Transactional(readOnly = true)
    public ActivityResponse getActivityById(Integer activityId) {

        User user = getAuthenticatedUser();

        Activity activity = activityDAO
                .getActivityByIdAndUserId(
                        activityId,
                        user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Activity not found"));

        return convertToResponse(activity);
    }

    // Update Daily Log
    public ActivityResponse updateActivity(
            Integer activityId,
            ActivityRequest request) {

        User user = getAuthenticatedUser();

        Activity activity = activityDAO
                .getActivityByIdAndUserId(
                        activityId,
                        user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Activity not found"));

        // Older entries stay editable; only moving an entry is restricted.
        if (!request.getActivityDate().equals(activity.getActivityDate())) {
            validateActivityDate(request);
        }

        updateActivityFields(activity, request);

        // An unassigned log may be moved into a workspace. A log that already
        // belongs to one is never moved, so workspaces cannot get mixed.
        Integer target = request.getWorkspaceId();
        if (target != null) {
            if (activity.getWorkspace() == null) {
                activity.setWorkspace(getDailyWorkspace(target, user));
            } else if (activity.getWorkspace().getWorkspaceId() != target) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "This log belongs to another workspace.");
            }
        }

        Activity updatedActivity = activityDAO.saveActivity(activity);

        return convertToResponse(updatedActivity);
    }

    // Delete Daily Log
    public void deleteActivity(Integer activityId) {

        User user = getAuthenticatedUser();

        Activity activity = activityDAO
                .getActivityByIdAndUserId(
                        activityId,
                        user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Activity not found"));

        activityDAO.deleteActivity(activity);
    }

    // Daily Logs of one Daily Operations workspace owned by the user
    @Transactional(readOnly = true)
    public List<ActivityResponse> getWorkspaceActivities(Integer workspaceId) {
        User user = getAuthenticatedUser();
        getDailyWorkspace(workspaceId, user);
        return activityDAO
                .getActivitiesByWorkspace(user.getUserId(), workspaceId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private Workspace getDailyWorkspace(Integer workspaceId, User user) {
        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Workspace not found"));
        if (workspace.getMode() != WorkspaceMode.DAILY_OPERATIONS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Daily logs need a Daily Operations workspace.");
        }
        return workspace;
    }
}