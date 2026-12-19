package com.trackflow.dao;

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

    // Save activity
    public Activity saveActivity(Activity activity) {
        return activityRepository.save(activity);
    }

    // Get all activities belonging to a user
    public List<Activity> getActivitiesByUserId(Integer userId) {
        return activityRepository
                .findByWorkspace_User_UserIdOrderByActivityDateDesc(userId);
    }

    // Get activity by ID and user ID
    public Optional<Activity> getActivityByIdAndUserId(
            Integer activityId, Integer userId) {

        return activityRepository
                .findByActivityIdAndWorkspace_User_UserId(
                        activityId, userId);
    }

    // Delete activity
    public void deleteActivity(Activity activity) {
        activityRepository.delete(activity);
    }
}