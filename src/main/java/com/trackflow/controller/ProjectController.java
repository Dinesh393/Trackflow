package com.trackflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.ProjectRequest;
import com.trackflow.dto.ProjectResponse;
import com.trackflow.service.ProjectService;

import jakarta.validation.Valid;

@RestController
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    // ==========================================
    // GLOBAL PROJECT APIs
    // ==========================================

    // Create standalone project
    @PostMapping("/api/projects")
    public ResponseEntity<ProjectResponse> createStandaloneProject(
            @Valid @RequestBody ProjectRequest request) {

        ProjectResponse response =
                projectService.createProject(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get all projects belonging to authenticated user
    @GetMapping("/api/projects")
    public ResponseEntity<List<ProjectResponse>> getAllUserProjects() {

        List<ProjectResponse> projects =
                projectService.getAllProjects();

        return ResponseEntity.ok(projects);
    }

    // Get a specific project
    @GetMapping("/api/projects/{projectId}")
    public ResponseEntity<ProjectResponse> getUserProjectById(
            @PathVariable Integer projectId) {

        ProjectResponse response =
                projectService.getProjectById(projectId);

        return ResponseEntity.ok(response);
    }

    // Update a project
    @PutMapping("/api/projects/{projectId}")
    public ResponseEntity<ProjectResponse> updateUserProject(
            @PathVariable Integer projectId,
            @Valid @RequestBody ProjectRequest request) {

        ProjectResponse response =
                projectService.updateProject(projectId, request);

        return ResponseEntity.ok(response);
    }

    // Delete a project
    @DeleteMapping("/api/projects/{projectId}")
    public ResponseEntity<Void> deleteUserProject(
            @PathVariable Integer projectId) {

        projectService.deleteProject(projectId);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // WORKSPACE PROJECT APIs
    // ==========================================

    // Create project inside a workspace
    @PostMapping("/api/workspaces/{workspaceId}/projects")
    public ResponseEntity<ProjectResponse> createWorkspaceProject(
            @PathVariable Integer workspaceId,
            @Valid @RequestBody ProjectRequest request) {

        ProjectResponse response =
                projectService.createProject(workspaceId, request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get projects inside a workspace
    @GetMapping("/api/workspaces/{workspaceId}/projects")
    public ResponseEntity<List<ProjectResponse>> getWorkspaceProjects(
            @PathVariable Integer workspaceId) {

        List<ProjectResponse> projects =
                projectService.getAllProjects(workspaceId);

        return ResponseEntity.ok(projects);
    }

    // Get a specific workspace project
    @GetMapping("/api/workspaces/{workspaceId}/projects/{projectId}")
    public ResponseEntity<ProjectResponse> getWorkspaceProjectById(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId) {

        ProjectResponse response =
                projectService.getProjectById(workspaceId, projectId);

        return ResponseEntity.ok(response);
    }

    // Update a workspace project
    @PutMapping("/api/workspaces/{workspaceId}/projects/{projectId}")
    public ResponseEntity<ProjectResponse> updateWorkspaceProject(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId,
            @Valid @RequestBody ProjectRequest request) {

        ProjectResponse response =
                projectService.updateProject(
                        workspaceId, projectId, request);

        return ResponseEntity.ok(response);
    }

    // Delete a workspace project
    @DeleteMapping("/api/workspaces/{workspaceId}/projects/{projectId}")
    public ResponseEntity<Void> deleteWorkspaceProject(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId) {

        projectService.deleteProject(workspaceId, projectId);

        return ResponseEntity.noContent().build();
    }
}