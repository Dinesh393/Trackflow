package com.trackflow.service;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.UserDAO;
import com.trackflow.dao.WorkspaceDAO;
import com.trackflow.dto.WorkspaceRequest;
import com.trackflow.dto.WorkspaceResponse;
import com.trackflow.entity.User;
import com.trackflow.entity.Workspace;

@Service
@Transactional
public class WorkspaceService {

    private final WorkspaceDAO workspaceDAO;
    private final UserDAO userDAO;

    public WorkspaceService(WorkspaceDAO workspaceDAO, UserDAO userDAO) {
        this.workspaceDAO = workspaceDAO;
        this.userDAO = userDAO;
    }

    // Get authenticated user
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("User is not authenticated");
        }

        String email = authentication.getName();

        return userDAO.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }

    // Convert Entity to Response DTO
    private WorkspaceResponse convertToResponse(Workspace workspace) {

        return new WorkspaceResponse(
                workspace.getWorkspaceId(),
                workspace.getWorkspaceName(),
                workspace.getDescription(),
                workspace.getWorkspaceType(),
                workspace.getCreatedAt(),
                workspace.getUpdatedAt()
        );
    }

    // Create Workspace
    public WorkspaceResponse createWorkspace(WorkspaceRequest request) {

        User user = getAuthenticatedUser();

        Workspace workspace = new Workspace();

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

        workspace.setWorkspaceName(request.getWorkspaceName());
        workspace.setDescription(request.getDescription());
        workspace.setWorkspaceType(request.getWorkspaceType());

        Workspace updatedWorkspace = workspaceDAO.saveWorkspace(workspace);

        return convertToResponse(updatedWorkspace);
    }

    // Delete Workspace
    public void deleteWorkspace(Integer workspaceId) {

        User user = getAuthenticatedUser();

        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        workspaceDAO.deleteWorkspace(workspace);
    }
}