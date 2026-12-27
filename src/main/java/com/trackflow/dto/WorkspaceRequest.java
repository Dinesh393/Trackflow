package com.trackflow.dto;

import com.trackflow.entity.WorkspaceMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class WorkspaceRequest {

    @NotBlank(message = "Workspace name is required")
    @Size(max = 255, message = "Workspace name cannot exceed 255 characters")
    private String workspaceName;

    @Size(max = 255, message = "Description cannot exceed 255 characters")
    private String description;

    @NotBlank(message = "Workspace type is required")
    @Size(max = 255, message = "Workspace type cannot exceed 255 characters")
    private String workspaceType;
    public WorkspaceRequest() {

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

    private WorkspaceMode mode;

    public WorkspaceMode getMode() {
        return mode;
    }

    public void setMode(WorkspaceMode mode) {
        this.mode = mode;
    }
}