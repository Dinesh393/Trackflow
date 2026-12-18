package com.trackflow.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.trackflow.dao.ProjectDAO;
import com.trackflow.dao.TaskDAO;
import com.trackflow.dao.WorkspaceDAO;
import com.trackflow.dto.TaskRequest;
import com.trackflow.dto.TaskResponse;
import com.trackflow.entity.Project;
import com.trackflow.entity.Task;
import com.trackflow.entity.TaskPriority;
import com.trackflow.entity.TaskStatus;
import com.trackflow.entity.User;
import com.trackflow.entity.Workspace;

@Service
public class TaskService {

    private final TaskDAO taskDAO;
    private final ProjectDAO projectDAO;
    private final WorkspaceDAO workspaceDAO;

    public TaskService(
            TaskDAO taskDAO,
            ProjectDAO projectDAO,
            WorkspaceDAO workspaceDAO) {

        this.taskDAO = taskDAO;
        this.projectDAO = projectDAO;
        this.workspaceDAO = workspaceDAO;
    }

    // Get authenticated user
    private User getAuthenticatedUser() {

        Object principal = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        if (!(principal instanceof User)) {
            throw new IllegalStateException("User is not authenticated");
        }

        return (User) principal;
    }

    // Verify project ownership
    private Project getAuthorizedProject(int workspaceId, int projectId) {

        User user = getAuthenticatedUser();

        Workspace workspace = workspaceDAO
                .getWorkspaceByIdAndUserId(workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));
        if (workspace == null) {
            throw new IllegalArgumentException("Workspace not found");
        }

        return projectDAO
                .getProjectByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));
    }

    // Convert Entity to Response DTO
    private TaskResponse convertToResponse(Task task) {

        TaskResponse response = new TaskResponse();

        response.setTaskId(task.getTaskId());
        response.setProjectId(task.getProject().getProjectId());
        response.setTaskTitle(task.getTaskTitle());
        response.setDescription(task.getDescription());
        response.setStatus(task.getStatus().name());
        response.setPriority(task.getPriority().name());
        response.setStartDate(task.getStartDate());
        response.setDueDate(task.getDueDate());
        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());

        return response;
    }

    // Validate request
    private void validateTaskRequest(TaskRequest request) {

        if (request.getTaskTitle() == null ||
                request.getTaskTitle().trim().isEmpty()) {

            throw new IllegalArgumentException("Task title is required");
        }

        if (request.getTaskTitle().length() > 150) {
            throw new IllegalArgumentException(
                    "Task title cannot exceed 150 characters");
        }

        if (request.getDescription() != null &&
                request.getDescription().length() > 1000) {

            throw new IllegalArgumentException(
                    "Description cannot exceed 1000 characters");
        }

        if (request.getStartDate() != null &&
                request.getDueDate() != null &&
                request.getDueDate().isBefore(request.getStartDate())) {

            throw new IllegalArgumentException(
                    "Due date cannot be before start date");
        }

        if (request.getStatus() != null) {
            try {
                TaskStatus.valueOf(request.getStatus().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid task status");
            }
        }

        if (request.getPriority() != null) {
            try {
                TaskPriority.valueOf(request.getPriority().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid task priority");
            }
        }
    }

    // CREATE TASK
    public TaskResponse createTask(
            int workspaceId,
            int projectId,
            TaskRequest request) {

        Project project = getAuthorizedProject(workspaceId, projectId);

        validateTaskRequest(request);

        Task task = new Task();

        task.setTaskTitle(request.getTaskTitle().trim());
        task.setDescription(request.getDescription());

        task.setStatus(request.getStatus() == null
                ? TaskStatus.TODO
                : TaskStatus.valueOf(request.getStatus().toUpperCase()));

        task.setPriority(request.getPriority() == null
                ? TaskPriority.MEDIUM
                : TaskPriority.valueOf(request.getPriority().toUpperCase()));

        task.setStartDate(request.getStartDate());
        task.setDueDate(request.getDueDate());

        task.setProject(project);

        Task savedTask = taskDAO.saveTask(task);

        return convertToResponse(savedTask);
    }

    // GET ALL TASKS FOR A PROJECT
    public List<TaskResponse> getTasksByProject(
            int workspaceId,
            int projectId) {

        getAuthorizedProject(workspaceId, projectId);

        return taskDAO.getTasksByProjectId(projectId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // GET TASK BY ID
    public TaskResponse getTaskById(
            int workspaceId,
            int projectId,
            int taskId) {

        getAuthorizedProject(workspaceId, projectId);

        Task task = taskDAO
                .getTaskByIdAndProjectId(taskId, projectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        return convertToResponse(task);
    }

    // UPDATE TASK
    public TaskResponse updateTask(
            int workspaceId,
            int projectId,
            int taskId,
            TaskRequest request) {

        getAuthorizedProject(workspaceId, projectId);

        Task task = taskDAO
                .getTaskByIdAndProjectId(taskId, projectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        validateTaskRequest(request);

        task.setTaskTitle(request.getTaskTitle().trim());
        task.setDescription(request.getDescription());

        if (request.getStatus() != null) {
            task.setStatus(
                    TaskStatus.valueOf(request.getStatus().toUpperCase()));
        }

        if (request.getPriority() != null) {
            task.setPriority(
                    TaskPriority.valueOf(request.getPriority().toUpperCase()));
        }

        task.setStartDate(request.getStartDate());
        task.setDueDate(request.getDueDate());

        Task updatedTask = taskDAO.saveTask(task);

        return convertToResponse(updatedTask);
    }

    // DELETE TASK
    public void deleteTask(
            int workspaceId,
            int projectId,
            int taskId) {

        getAuthorizedProject(workspaceId, projectId);

        Task task = taskDAO
                .getTaskByIdAndProjectId(taskId, projectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        taskDAO.deleteTask(task);
    }
}