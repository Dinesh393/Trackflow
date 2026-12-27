package com.trackflow.dao;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.Activity;
import com.trackflow.repository.ActivityRepository;

@Repository
public class ActivityDAO {

    private final ActivityRepository activityRepository;

    public ActivityDAO(ActivityRepository activityRepository) {
        this.activityRepository = activityRepository;
    }

    // Save Daily Log
    public Activity saveActivity(Activity activity) {
        return activityRepository.save(activity);
    }

    // Get all Daily Logs belonging to a user
    public List<Activity> getActivitiesByUserId(int userId) {
        return activityRepository
                .findByUser_UserIdOrderByActivityDateDesc(userId);
    }

    // Get Daily Log by ID and User ID
    public Optional<Activity> getActivityByIdAndUserId(
            int activityId,
            int userId) {

        return activityRepository
                .findByActivityIdAndUser_UserId(activityId, userId);
    }

    // Delete Daily Log
    public void deleteActivity(Activity activity) {
        activityRepository.delete(activity);
    }
    
    public List<Activity> getActivitiesByUserIdAndDateRange(
            int userId,
            LocalDate startDate,
            LocalDate endDate) {

        return activityRepository
                .findByUser_UserIdAndActivityDateBetweenOrderByActivityDateAsc(
                        userId,
                        startDate,
                        endDate
                );
    }

    public List<Activity> getActivitiesByWorkspace(int userId, int workspaceId) {
        return activityRepository
                .findByUser_UserIdAndWorkspace_WorkspaceIdOrderByActivityDateDesc(
                        userId, workspaceId);
    }

    public List<Activity> getWorkspaceActivitiesBetween(
            int userId, int workspaceId, LocalDate startDate, LocalDate endDate) {
        return activityRepository
                .findByUser_UserIdAndWorkspace_WorkspaceIdAndActivityDateBetweenOrderByActivityDateAscActivityIdAsc(
                        userId, workspaceId, startDate, endDate);
    }
}