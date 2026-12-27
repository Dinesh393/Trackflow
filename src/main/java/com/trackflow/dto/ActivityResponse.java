package com.trackflow.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ActivityResponse {

    private int activityId;

    private String title;

    private String description;

    private LocalDate activityDate;

    private String notes;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public ActivityResponse(
            int activityId,
            String title,
            String description,
            LocalDate activityDate,
            String notes,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.activityId = activityId;
        this.title = title;
        this.description = description;
        this.activityDate = activityDate;
        this.notes = notes;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    private Integer workspaceId;
    private String workspaceName;

    public Integer getWorkspaceId() {
        return workspaceId;
    }

    public String getWorkspaceName() {
        return workspaceName;
    }

    public void setWorkspace(Integer workspaceId, String workspaceName) {
        this.workspaceId = workspaceId;
        this.workspaceName = workspaceName;
    }
}