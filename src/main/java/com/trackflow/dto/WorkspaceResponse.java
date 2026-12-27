package com.trackflow.dto;

import com.trackflow.entity.WorkspaceMode;
import java.time.LocalDateTime;

public class WorkspaceResponse {

    private int workspaceId;
    private String workspaceName;
    private String description;
    private String workspaceType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public WorkspaceResponse() {

    }

    public WorkspaceResponse(int workspaceId, String workspaceName,
            String description, String workspaceType,
            LocalDateTime createdAt, LocalDateTime updatedAt) {

        this.workspaceId = workspaceId;
        this.workspaceName = workspaceName;
        this.description = description;
        this.workspaceType = workspaceType;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public int getWorkspaceId() {
        return workspaceId;
    }

    public void setWorkspaceId(int workspaceId) {
        this.workspaceId = workspaceId;
    }

    public String getWorkspaceName() {
        return workspaceName;
    }

    public void setWorkspaceName(String workspaceName) {
        this.workspaceName = workspaceName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getWorkspaceType() {
        return workspaceType;
    }

    public void setWorkspaceType(String workspaceType) {
        this.workspaceType = workspaceType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    private WorkspaceMode mode;

    public WorkspaceMode getMode() {
        return mode;
    }

    public void setMode(WorkspaceMode mode) {
        this.mode = mode;
    }
}