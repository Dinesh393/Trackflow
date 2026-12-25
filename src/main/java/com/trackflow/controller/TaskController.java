package com.trackflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.TaskRequest;
import com.trackflow.dto.TaskResponse;
import com.trackflow.service.TaskService;

@RestController
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // ==========================================
    // GLOBAL TASK APIs
    // ==========================================

    // CREATE TASK
    @PostMapping("/api/projects/{projectId}/tasks")
    public ResponseEntity<TaskResponse> createGlobalTask(
            @PathVariable Integer projectId,
            @RequestBody TaskRequest request) {

        TaskResponse response =
                taskService.createTask(projectId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET ALL TASKS FOR A PROJECT
    @GetMapping("/api/projects/{projectId}/tasks")
    public ResponseEntity<List<TaskResponse>> getGlobalTasks(
            @PathVariable Integer projectId) {

        return ResponseEntity.ok(
                taskService.getTasksByProject(projectId));
    }

    // GET TASK BY ID
    @GetMapping("/api/projects/{projectId}/tasks/{taskId}")
    public ResponseEntity<TaskResponse> getGlobalTaskById(
            @PathVariable Integer projectId,
            @PathVariable Integer taskId) {

        return ResponseEntity.ok(
                taskService.getTaskById(projectId, taskId));
    }

    // UPDATE TASK
    @PutMapping("/api/projects/{projectId}/tasks/{taskId}")
    public ResponseEntity<TaskResponse> updateGlobalTask(
            @PathVariable Integer projectId,
            @PathVariable Integer taskId,
            @RequestBody TaskRequest request) {

        return ResponseEntity.ok(
                taskService.updateTask(projectId, taskId, request));
    }

    // DELETE TASK
    @DeleteMapping("/api/projects/{projectId}/tasks/{taskId}")
    public ResponseEntity<Void> deleteGlobalTask(
            @PathVariable Integer projectId,
            @PathVariable Integer taskId) {

        taskService.deleteTask(projectId, taskId);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // EXISTING WORKSPACE TASK APIs
    // ==========================================

    // CREATE TASK
    @PostMapping("/api/workspaces/{workspaceId}/projects/{projectId}/tasks")
    public ResponseEntity<TaskResponse> createWorkspaceTask(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId,
            @RequestBody TaskRequest request) {

        TaskResponse response = taskService.createTask(
                workspaceId, projectId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET ALL TASKS
    @GetMapping("/api/workspaces/{workspaceId}/projects/{projectId}/tasks")
    public ResponseEntity<List<TaskResponse>> getWorkspaceTasks(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId) {

        return ResponseEntity.ok(
                taskService.getTasksByProject(workspaceId, projectId));
    }

    // GET TASK BY ID
    @GetMapping("/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}")
    public ResponseEntity<TaskResponse> getWorkspaceTaskById(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId,
            @PathVariable Integer taskId) {

        return ResponseEntity.ok(
                taskService.getTaskById(
                        workspaceId, projectId, taskId));
    }

    // UPDATE TASK
    @PutMapping("/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}")
    public ResponseEntity<TaskResponse> updateWorkspaceTask(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId,
            @PathVariable Integer taskId,
            @RequestBody TaskRequest request) {

        return ResponseEntity.ok(
                taskService.updateTask(
                        workspaceId, projectId, taskId, request));
    }

    // DELETE TASK
    @DeleteMapping("/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}")
    public ResponseEntity<Void> deleteWorkspaceTask(
            @PathVariable Integer workspaceId,
            @PathVariable Integer projectId,
            @PathVariable Integer taskId) {

        taskService.deleteTask(workspaceId, projectId, taskId);

        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/api/tasks")
    public ResponseEntity<List<TaskResponse>> getAllTasks() {

        return ResponseEntity.ok(taskService.getAllTasks());
    }
}