package com.trackflow.service;

import com.trackflow.entity.WorkspaceMode;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.ProjectDAO;
import com.trackflow.dao.WorkspaceDAO;
import com.trackflow.dto.ProjectRequest;
import com.trackflow.dto.ProjectResponse;
import com.trackflow.entity.Project;
import com.trackflow.entity.User;
import com.trackflow.entity.Workspace;

@Service
@Transactional
public class ProjectService {

    private final ProjectDAO projectDAO;
    private final WorkspaceDAO workspaceDAO;

    public ProjectService(
            ProjectDAO projectDAO,
            WorkspaceDAO workspaceDAO) {

        this.projectDAO = projectDAO;
        this.workspaceDAO = workspaceDAO;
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

    // Get workspace belonging to authenticated user
    private Workspace getUserWorkspace(Integer workspaceId) {

        User user = getAuthenticatedUser();

        Workspace found = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));
        if (found.getMode() == WorkspaceMode.DAILY_OPERATIONS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Projects are not available in a Daily Operations workspace.");
        }
        return found;
    }

    // Convert Project entity to response DTO
    private ProjectResponse convertToResponse(Project project) {

        Integer workspaceId = project.getWorkspace() != null
                ? project.getWorkspace().getWorkspaceId()
                : null;

        return new ProjectResponse(
                project.getProjectId(),
                workspaceId,
                project.getProjectName(),
                project.getDescription(),
                project.getStatus(),
                project.getStartDate(),
                project.getDueDate(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }

    // ==========================================
    // GLOBAL PROJECT OPERATIONS
    // ==========================================

    // Create standalone project
    public ProjectResponse createProject(ProjectRequest request) {

        User user = getAuthenticatedUser();

        Project project = new Project();

        project.setUser(user);
        project.setWorkspace(null);

        project.setProjectName(request.getProjectName());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setStartDate(request.getStartDate());
        project.setDueDate(request.getDueDate());

        Project savedProject = projectDAO.saveProject(project);

        return convertToResponse(savedProject);
    }

    // Get all projects belonging to authenticated user
    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {

        User user = getAuthenticatedUser();

        return projectDAO
                .getProjectsByUserId(user.getUserId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get a specific project belonging to authenticated user
    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Integer projectId) {

        User user = getAuthenticatedUser();

        Project project = projectDAO
                .getProjectByIdAndUserId(projectId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        return convertToResponse(project);
    }

    // Update a project belonging to authenticated user
    public ProjectResponse updateProject(
            Integer projectId,
            ProjectRequest request) {

        User user = getAuthenticatedUser();

        Project project = projectDAO
                .getProjectByIdAndUserId(projectId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        project.setProjectName(request.getProjectName());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setStartDate(request.getStartDate());
        project.setDueDate(request.getDueDate());

        Project updatedProject = projectDAO.saveProject(project);

        return convertToResponse(updatedProject);
    }

    // Delete a project belonging to authenticated user
    public void deleteProject(Integer projectId) {

        User user = getAuthenticatedUser();

        Project project = projectDAO
                .getProjectByIdAndUserId(projectId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        projectDAO.deleteProject(project);
    }

    // ==========================================
    // WORKSPACE-ASSOCIATED PROJECT OPERATIONS
    // ==========================================

    // Create project inside a workspace
    public ProjectResponse createProject(
            Integer workspaceId,
            ProjectRequest request) {

        User user = getAuthenticatedUser();

        Workspace workspace = getUserWorkspace(workspaceId);

        Project project = new Project();

        project.setUser(user);
        project.setWorkspace(workspace);

        project.setProjectName(request.getProjectName());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setStartDate(request.getStartDate());
        project.setDueDate(request.getDueDate());

        Project savedProject = projectDAO.saveProject(project);

        return convertToResponse(savedProject);
    }

    // Get projects inside a workspace
    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects(Integer workspaceId) {

        User user = getAuthenticatedUser();

        getUserWorkspace(workspaceId);

        return projectDAO
                .getProjectsByWorkspaceIdAndUserId(
                        workspaceId, user.getUserId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get a project inside a workspace
    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(
            Integer workspaceId,
            Integer projectId) {

        User user = getAuthenticatedUser();

        getUserWorkspace(workspaceId);

        Project project = projectDAO
                .getProjectByIdAndWorkspaceIdAndUserId(
                        projectId, workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        return convertToResponse(project);
    }

    // Update a project inside a workspace
    public ProjectResponse updateProject(
            Integer workspaceId,
            Integer projectId,
            ProjectRequest request) {

        User user = getAuthenticatedUser();

        getUserWorkspace(workspaceId);

        Project project = projectDAO
                .getProjectByIdAndWorkspaceIdAndUserId(
                        projectId, workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        project.setProjectName(request.getProjectName());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setStartDate(request.getStartDate());
        project.setDueDate(request.getDueDate());

        Project updatedProject = projectDAO.saveProject(project);

        return convertToResponse(updatedProject);
    }

    // Delete a project inside a workspace
    public void deleteProject(
            Integer workspaceId,
            Integer projectId) {

        User user = getAuthenticatedUser();

        getUserWorkspace(workspaceId);

        Project project = projectDAO
                .getProjectByIdAndWorkspaceIdAndUserId(
                        projectId, workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        projectDAO.deleteProject(project);
    }
}