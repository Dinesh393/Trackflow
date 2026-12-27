package com.trackflow.service;

import com.trackflow.entity.WorkspaceMode;
import com.trackflow.dao.ActivityDAO;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.ProjectDAO;
import com.trackflow.dao.UserDAO;
import com.trackflow.dao.WorkspaceDAO;
import com.trackflow.dto.WorkspaceRequest;
import com.trackflow.dto.WorkspaceResponse;
import com.trackflow.entity.Project;
import com.trackflow.entity.User;
import com.trackflow.entity.Workspace;

@Service
@Transactional
public class WorkspaceService {

    private final WorkspaceDAO workspaceDAO;
    private final UserDAO userDAO;
    private final ProjectDAO projectDAO;

    private final ActivityDAO activityDAO;

    public WorkspaceService(
            WorkspaceDAO workspaceDAO,
            UserDAO userDAO,
            ProjectDAO projectDAO,
            ActivityDAO activityDAO) {
        this.activityDAO = activityDAO;

        this.workspaceDAO = workspaceDAO;
        this.userDAO = userDAO;
        this.projectDAO = projectDAO;
    }

    // Get authenticated user
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof User)) {

            throw new IllegalStateException("User is not authenticated");
        }

        return (User) authentication.getPrincipal();
    }

    // Convert Entity to Response DTO
    private WorkspaceResponse convertToResponse(Workspace workspace) {

        WorkspaceResponse response = new WorkspaceResponse(
                workspace.getWorkspaceId(),
                workspace.getWorkspaceName(),
                workspace.getDescription(),
                workspace.getWorkspaceType(),
                workspace.getCreatedAt(),
                workspace.getUpdatedAt()
        );
        response.setMode(workspace.getMode());
        return response;
    }

    // Create Workspace
    public WorkspaceResponse createWorkspace(WorkspaceRequest request) {

        User user = getAuthenticatedUser();

        if (request.getMode() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Choose Daily Operations or Project Management.");
        }

        Workspace workspace = new Workspace();
        workspace.setMode(request.getMode());

        workspace.setWorkspaceName(request.getWorkspaceName());
        workspace.setDescription(request.getDescription());
        workspace.setWorkspaceType(request.getWorkspaceType());
        workspace.setUser(user);

        Workspace savedWorkspace = workspaceDAO.saveWorkspace(workspace);

        return convertToResponse(savedWorkspace);
    }

    // Get All Workspaces
    @Transactional(readOnly = true)
    public List<WorkspaceResponse> getAllWorkspaces() {

        User user = getAuthenticatedUser();

        return workspaceDAO.getWorkspacesByUserId(user.getUserId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get Workspace By ID
    @Transactional(readOnly = true)
    public WorkspaceResponse getWorkspaceById(Integer workspaceId) {

        User user = getAuthenticatedUser();

        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        return convertToResponse(workspace);
    }

    // Update Workspace
    public WorkspaceResponse updateWorkspace(
            Integer workspaceId, WorkspaceRequest request) {

        User user = getAuthenticatedUser();

        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        if (request.getMode() != null && request.getMode() != workspace.getMode()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "The workspace type cannot be changed after creation.");
        }

        workspace.setWorkspaceName(request.getWorkspaceName());
        workspace.setDescription(request.getDescription());
        workspace.setWorkspaceType(request.getWorkspaceType());

        Workspace updatedWorkspace = workspaceDAO.saveWorkspace(workspace);

        return convertToResponse(updatedWorkspace);
    }

    // Delete Workspace without deleting its projects or tasks
    public void deleteWorkspace(Integer workspaceId) {

        User user = getAuthenticatedUser();

        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        // Get all projects belonging to this workspace and user
        List<Project> projects =
                projectDAO.getProjectsByWorkspaceIdAndUserId(
                        workspaceId, user.getUserId());

        // Detach each project from the workspace
        for (Project project : projects) {

            project.setWorkspace(null);

            projectDAO.saveProject(project);
        }

        // Keep the daily logs: they go back to the unassigned list
        activityDAO.getActivitiesByWorkspace(user.getUserId(), workspaceId)
                .forEach(activity -> activity.setWorkspace(null));

        // Delete workspace after detaching its projects
        workspaceDAO.deleteWorkspace(workspace);
    }
}