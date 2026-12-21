package com.trackflow.service;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.ActivityDAO;
import com.trackflow.dto.ActivityRequest;
import com.trackflow.dto.ActivityResponse;
import com.trackflow.entity.Activity;
import com.trackflow.entity.User;

@Service
@Transactional
public class ActivityService {

    private final ActivityDAO activityDAO;

    public ActivityService(ActivityDAO activityDAO) {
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

        return new ActivityResponse(
                activity.getActivityId(),
                activity.getTitle(),
                activity.getDescription(),
                activity.getActivityDate(),
                activity.getNotes(),
                activity.getCreatedAt(),
                activity.getUpdatedAt()
        );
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

    // Create Daily Log
    public ActivityResponse createActivity(ActivityRequest request) {

        User user = getAuthenticatedUser();

        Activity activity = new Activity();

        updateActivityFields(activity, request);

        activity.setUser(user);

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

        updateActivityFields(activity, request);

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
}