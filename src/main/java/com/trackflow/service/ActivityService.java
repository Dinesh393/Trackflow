package com.trackflow.service;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.ActivityDAO;
import com.trackflow.dao.ProjectDAO;
import com.trackflow.dao.TaskDAO;
import com.trackflow.dao.WorkspaceDAO;

import com.trackflow.dto.ActivityRequest;
import com.trackflow.dto.ActivityResponse;

import com.trackflow.entity.Activity;
import com.trackflow.entity.Project;
import com.trackflow.entity.Task;
import com.trackflow.entity.User;
import com.trackflow.entity.Workspace;

@Service
@Transactional
public class ActivityService {

    private final ActivityDAO activityDAO;
    private final WorkspaceDAO workspaceDAO;
    private final ProjectDAO projectDAO;
    private final TaskDAO taskDAO;

    public ActivityService(
            ActivityDAO activityDAO,
            WorkspaceDAO workspaceDAO,
            ProjectDAO projectDAO,
            TaskDAO taskDAO) {

        this.activityDAO = activityDAO;
        this.workspaceDAO = workspaceDAO;
        this.projectDAO = projectDAO;
        this.taskDAO = taskDAO;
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

        Workspace workspace = activity.getWorkspace();
        Project project = activity.getProject();
        Task task = activity.getTask();

        return new ActivityResponse(
                activity.getActivityId(),
                activity.getTitle(),
                activity.getDescription(),
                activity.getActivityDate(),
                activity.getNotes(),
                activity.getNextSteps(),

                workspace.getWorkspaceId(),
                workspace.getWorkspaceName(),

                project != null ? project.getProjectId() : null,
                project != null ? project.getProjectName() : null,

                task != null ? task.getTaskId() : null,
                task != null ? task.getTaskTitle() : null,

                activity.getCreatedAt(),
                activity.getUpdatedAt()
        );
    }

    // Validate and assign workspace, project and task
    private void assignRelationships(
            Activity activity, ActivityRequest request) {

        User user = getAuthenticatedUser();

        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(
                        request.getWorkspaceId(),
                        user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        activity.setWorkspace(workspace);

        // Project is optional
        if (request.getProjectId() != null) {

            Project project = projectDAO
                    .getProjectByIdAndWorkspaceId(
                            request.getProjectId(),
                            request.getWorkspaceId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Project not found"));

            activity.setProject(project);

        } else {

            activity.setProject(null);
        }

        // Task is optional
        if (request.getTaskId() != null) {

            if (request.getProjectId() == null) {
                throw new IllegalArgumentException(
                        "Select a project before assigning a task");
            }

            Task task = taskDAO
                    .getTaskByIdAndProjectId(
                            request.getTaskId(),
                            request.getProjectId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Task not found"));

            activity.setTask(task);

        } else {

            activity.setTask(null);
        }
    }

    // Apply request data to activity
    private void updateActivityFields(
            Activity activity, ActivityRequest request) {

        activity.setTitle(request.getTitle());
        activity.setDescription(request.getDescription());
        activity.setActivityDate(request.getActivityDate());
        activity.setNotes(request.getNotes());
        activity.setNextSteps(request.getNextSteps());
    }

    // Create Daily Log
    public ActivityResponse createActivity(ActivityRequest request) {

        Activity activity = new Activity();

        updateActivityFields(activity, request);

        assignRelationships(activity, request);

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

        assignRelationships(activity, request);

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