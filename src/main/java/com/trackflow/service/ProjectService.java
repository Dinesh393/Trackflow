package com.trackflow.service;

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

    private Workspace getUserWorkspace(Integer workspaceId) {

        User user = getAuthenticatedUser();

        return workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));
    }

    private ProjectResponse convertToResponse(Project project) {

        return new ProjectResponse(
                project.getProjectId(),
                project.getWorkspace().getWorkspaceId(),
                project.getProjectName(),
                project.getDescription(),
                project.getStatus(),
                project.getStartDate(),
                project.getDueDate(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }

    public ProjectResponse createProject(
            Integer workspaceId, ProjectRequest request) {

        Workspace workspace = getUserWorkspace(workspaceId);

        Project project = new Project();

        project.setProjectName(request.getProjectName());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setStartDate(request.getStartDate());
        project.setDueDate(request.getDueDate());
        project.setWorkspace(workspace);

        Project savedProject = projectDAO.saveProject(project);

        return convertToResponse(savedProject);
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects(Integer workspaceId) {

        getUserWorkspace(workspaceId);

        return projectDAO
                .getProjectsByWorkspaceId(workspaceId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(
            Integer workspaceId, Integer projectId) {

        getUserWorkspace(workspaceId);

        Project project = projectDAO
                .getProjectByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        return convertToResponse(project);
    }

    public ProjectResponse updateProject(
            Integer workspaceId,
            Integer projectId,
            ProjectRequest request) {

        getUserWorkspace(workspaceId);

        Project project = projectDAO
                .getProjectByIdAndWorkspaceId(projectId, workspaceId)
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

    public void deleteProject(Integer workspaceId, Integer projectId) {

        getUserWorkspace(workspaceId);

        Project project = projectDAO
                .getProjectByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        projectDAO.deleteProject(project);
    }
}