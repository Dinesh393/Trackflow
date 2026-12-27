package com.trackflow.service;

import java.util.List;

import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

@Service
@Transactional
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

    // ==========================================
    // AUTHENTICATION AND AUTHORIZATION
    // ==========================================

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

    // Verify project ownership independently of workspace
    private Project getAuthorizedProject(Integer projectId) {

        User user = getAuthenticatedUser();

        return projectDAO
                .getProjectByIdAndUserId(projectId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));
    }

    // Verify project ownership within a workspace
    private Project getAuthorizedWorkspaceProject(
            Integer workspaceId,
            Integer projectId) {

        User user = getAuthenticatedUser();

        // Verify workspace ownership
        workspaceDAO
                .getWorkspaceByIdAndUserId(
                        workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        // Verify project ownership and workspace association
        return projectDAO
                .getProjectByIdAndWorkspaceIdAndUserId(
                        projectId, workspaceId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));
    }

    // ==========================================
    // ENTITY TO RESPONSE CONVERSION
    // ==========================================

    private TaskResponse convertToResponse(Task task) {

        TaskResponse response = new TaskResponse();

        response.setProjectName(task.getProject().getProjectName());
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

    // ==========================================
    // VALIDATION
    // ==========================================

    private void validateTaskRequest(TaskRequest request) {

        if (request.getTaskTitle() == null
                || request.getTaskTitle().trim().isEmpty()) {

            throw new IllegalArgumentException("Task title is required");
        }

        if (request.getTaskTitle().length() > 150) {
            throw new IllegalArgumentException(
                    "Task title cannot exceed 150 characters");
        }

        if (request.getDescription() != null
                && request.getDescription().length() > 1000) {

            throw new IllegalArgumentException(
                    "Description cannot exceed 1000 characters");
        }

        if (request.getStartDate() != null
                && request.getDueDate() != null
                && request.getDueDate().isBefore(request.getStartDate())) {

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
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid task priority");
            }
        }
    }

    // ==========================================
    // COMMON TASK OPERATIONS
    // ==========================================

    private TaskResponse createTaskForProject(
            Project project,
            TaskRequest request) {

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

    private List<TaskResponse> getTasksForProject(Integer projectId) {

        return taskDAO.getTasksByProjectId(projectId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private TaskResponse getTaskForProject(
            Integer projectId,
            Integer taskId) {

        Task task = taskDAO
                .getTaskByIdAndProjectId(taskId, projectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        return convertToResponse(task);
    }

    private TaskResponse updateTaskForProject(
            Integer projectId,
            Integer taskId,
            TaskRequest request) {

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

    private void deleteTaskForProject(
            Integer projectId,
            Integer taskId) {

        Task task = taskDAO
                .getTaskByIdAndProjectId(taskId, projectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        taskDAO.deleteTask(task);
    }

    // ==========================================
    // GLOBAL TASK APIs
    // ==========================================

    // Create task for any user-owned project
    public TaskResponse createTask(
            Integer projectId,
            TaskRequest request) {

        Project project = getAuthorizedProject(projectId);

        return createTaskForProject(project, request);
    }

    // Get all tasks belonging to a project
    @Transactional(readOnly = true)
    public List<TaskResponse> getTasksByProject(Integer projectId) {

        getAuthorizedProject(projectId);

        return getTasksForProject(projectId);
    }

    // Get specific task
    @Transactional(readOnly = true)
    public TaskResponse getTaskById(
            Integer projectId,
            Integer taskId) {

        getAuthorizedProject(projectId);

        return getTaskForProject(projectId, taskId);
    }

    // Update task
    public TaskResponse updateTask(
            Integer projectId,
            Integer taskId,
            TaskRequest request) {

        getAuthorizedProject(projectId);

        return updateTaskForProject(projectId, taskId, request);
    }

    // Delete task
    public void deleteTask(
            Integer projectId,
            Integer taskId) {

        getAuthorizedProject(projectId);

        deleteTaskForProject(projectId, taskId);
    }

    // ==========================================
    // EXISTING WORKSPACE TASK APIs
    // ==========================================

    // Create task inside workspace project
    public TaskResponse createTask(
            int workspaceId,
            int projectId,
            TaskRequest request) {

        Project project = getAuthorizedWorkspaceProject(
                workspaceId, projectId);

        return createTaskForProject(project, request);
    }

    // Get tasks inside workspace project
    @Transactional(readOnly = true)
    public List<TaskResponse> getTasksByProject(
            int workspaceId,
            int projectId) {

        getAuthorizedWorkspaceProject(workspaceId, projectId);

        return getTasksForProject(projectId);
    }

    // Get task inside workspace project
    @Transactional(readOnly = true)
    public TaskResponse getTaskById(
            int workspaceId,
            int projectId,
            int taskId) {

        getAuthorizedWorkspaceProject(workspaceId, projectId);

        return getTaskForProject(projectId, taskId);
    }

    // Update task inside workspace project
    public TaskResponse updateTask(
            int workspaceId,
            int projectId,
            int taskId,
            TaskRequest request) {

        getAuthorizedWorkspaceProject(workspaceId, projectId);

        return updateTaskForProject(projectId, taskId, request);
    }

    // Delete task inside workspace project
    public void deleteTask(
            int workspaceId,
            int projectId,
            int taskId) {

        getAuthorizedWorkspaceProject(workspaceId, projectId);

        deleteTaskForProject(projectId, taskId);
    }
    
    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks() {

        User user = getAuthenticatedUser();

        return taskDAO.getTasksByUserId(user.getUserId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
}