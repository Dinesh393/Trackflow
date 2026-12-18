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
@RequestMapping("/api/workspaces/{workspaceId}/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @PathVariable Integer workspaceId,
            @Valid @RequestBody ProjectRequest request) {

        ProjectResponse response =
                projectService.createProject(workspaceId, request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects(
            @PathVariable Integer workspaceId) {

        List<ProjectResponse> projects =
                projectService.getAllProjects(workspaceId);

        return ResponseEntity.ok(projects);
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> getProjectById(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId) {

        ProjectResponse response =
                projectService.getProjectById(workspaceId, projectId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId,
            @Valid @RequestBody ProjectRequest request) {

        ProjectResponse response =
                projectService.updateProject(workspaceId, projectId, request);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{projectId}")
    public ResponseEntity<Void> deleteProject(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId) {

        projectService.deleteProject(workspaceId, projectId);

        return ResponseEntity.noContent().build();
    }
}