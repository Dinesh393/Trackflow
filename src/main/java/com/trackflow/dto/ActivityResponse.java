package com.trackflow.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ActivityResponse {

    private int activityId;

    private String title;
    private String description;
    private LocalDate activityDate;
    private String notes;
    private String nextSteps;

    private Integer workspaceId;
    private String workspaceName;

    private Integer projectId;
    private String projectName;

    private Integer taskId;
    private String taskTitle;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ActivityResponse(
            int activityId,
            String title,
            String description,
            LocalDate activityDate,
            String notes,
            String nextSteps,
            Integer workspaceId,
            String workspaceName,
            Integer projectId,
            String projectName,
            Integer taskId,
            String taskTitle,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.activityId = activityId;
        this.title = title;
        this.description = description;
        this.activityDate = activityDate;
        this.notes = notes;
        this.nextSteps = nextSteps;
        this.workspaceId = workspaceId;
        this.workspaceName = workspaceName;
        this.projectId = projectId;
        this.projectName = projectName;
        this.taskId = taskId;
        this.taskTitle = taskTitle;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public int getActivityId() {
        return activityId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getActivityDate() {
        return activityDate;
    }

    public String getNotes() {
        return notes;
    }

    public String getNextSteps() {
        return nextSteps;
    }

    public Integer getWorkspaceId() {
        return workspaceId;
    }

    public String getWorkspaceName() {
        return workspaceName;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public String getProjectName() {
        return projectName;
    }

    public Integer getTaskId() {
        return taskId;
    }

    public String getTaskTitle() {
        return taskTitle;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}