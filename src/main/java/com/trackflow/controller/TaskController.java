package com.trackflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.TaskRequest;
import com.trackflow.dto.TaskResponse;
import com.trackflow.service.TaskService;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/projects/{projectId}/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // CREATE TASK
    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @PathVariable int workspaceId,
            @PathVariable int projectId,
            @RequestBody TaskRequest request) {

        TaskResponse response = taskService.createTask(
                workspaceId, projectId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET ALL TASKS
    @GetMapping
    public ResponseEntity<List<TaskResponse>> getTasks(
            @PathVariable int workspaceId,
            @PathVariable int projectId) {

        return ResponseEntity.ok(
                taskService.getTasksByProject(workspaceId, projectId));
    }

    // GET TASK BY ID
    @GetMapping("/{taskId}")
    public ResponseEntity<TaskResponse> getTaskById(
            @PathVariable int workspaceId,
            @PathVariable int projectId,
            @PathVariable int taskId) {

        return ResponseEntity.ok(
                taskService.getTaskById(workspaceId, projectId, taskId));
    }

    // UPDATE TASK
    @PutMapping("/{taskId}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable int workspaceId,
            @PathVariable int projectId,
            @PathVariable int taskId,
            @RequestBody TaskRequest request) {

        return ResponseEntity.ok(
                taskService.updateTask(
                        workspaceId, projectId, taskId, request));
    }

    // DELETE TASK
    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable int workspaceId,
            @PathVariable int projectId,
            @PathVariable int taskId) {

        taskService.deleteTask(workspaceId, projectId, taskId);

        return ResponseEntity.noContent().build();
    }
}