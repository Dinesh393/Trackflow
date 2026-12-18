package com.trackflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.WorkspaceRequest;
import com.trackflow.dto.WorkspaceResponse;
import com.trackflow.service.WorkspaceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    // Create Workspace
    @PostMapping
    public ResponseEntity<WorkspaceResponse> createWorkspace(
            @Valid @RequestBody WorkspaceRequest request) {

        WorkspaceResponse response =
                workspaceService.createWorkspace(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get All Workspaces
    @GetMapping
    public ResponseEntity<List<WorkspaceResponse>> getAllWorkspaces() {

        List<WorkspaceResponse> workspaces =
                workspaceService.getAllWorkspaces();

        return ResponseEntity.ok(workspaces);
    }

    // Get Workspace By ID
    @GetMapping("/{workspaceId}")
    public ResponseEntity<WorkspaceResponse> getWorkspaceById(
            @PathVariable Integer workspaceId) {

        WorkspaceResponse response =
                workspaceService.getWorkspaceById(workspaceId);

        return ResponseEntity.ok(response);
    }

    // Update Workspace
    @PutMapping("/{workspaceId}")
    public ResponseEntity<WorkspaceResponse> updateWorkspace(
            @PathVariable Integer workspaceId,
            @Valid @RequestBody WorkspaceRequest request) {

        WorkspaceResponse response =
                workspaceService.updateWorkspace(workspaceId, request);

        return ResponseEntity.ok(response);
    }

    // Delete Workspace
    @DeleteMapping("/{workspaceId}")
    public ResponseEntity<Void> deleteWorkspace(
            @PathVariable Integer workspaceId) {

        workspaceService.deleteWorkspace(workspaceId);

        return ResponseEntity.noContent().build();
    }
}