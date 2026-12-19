package com.trackflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Activity;

public interface ActivityRepository extends JpaRepository<Activity, Integer> {

    // Get all activities belonging to a user
    List<Activity> findByWorkspace_User_UserIdOrderByActivityDateDesc(
            Integer userId);

    // Get activity by ID and authenticated user
    Optional<Activity> findByActivityIdAndWorkspace_User_UserId(
            Integer activityId, Integer userId);

    // Delete activities by workspace
    void deleteByWorkspace_WorkspaceId(int workspaceId);

    // Delete activities by project
    void deleteByProject_ProjectId(int projectId);

    // Delete activities by task
    void deleteByTask_TaskId(int taskId);
}