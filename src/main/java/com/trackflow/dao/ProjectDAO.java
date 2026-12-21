package com.trackflow.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.entity.Project;
import com.trackflow.entity.Task;
import com.trackflow.repository.ProjectRepository;
import com.trackflow.repository.TaskRepository;

@Repository
public class ProjectDAO {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public ProjectDAO(
            ProjectRepository projectRepository,
            TaskRepository taskRepository) {

        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    // Save project
    public Project saveProject(Project project) {
        return projectRepository.save(project);
    }

    // Get all projects belonging to a user
    public List<Project> getProjectsByUserId(Integer userId) {
        return projectRepository.findByUserUserId(userId);
    }

    // Get project by project ID and user ID
    public Optional<Project> getProjectByIdAndUserId(
            Integer projectId,
            Integer userId) {

        return projectRepository.findByProjectIdAndUserUserId(
                projectId, userId);
    }

    // Get projects belonging to a user within a workspace
    public List<Project> getProjectsByWorkspaceIdAndUserId(
            Integer workspaceId,
            Integer userId) {

        return projectRepository.findByWorkspaceWorkspaceIdAndUserUserId(
                workspaceId, userId);
    }

    // Get project by project ID, workspace ID and user ID
    public Optional<Project> getProjectByIdAndWorkspaceIdAndUserId(
            Integer projectId,
            Integer workspaceId,
            Integer userId) {

        return projectRepository
                .findByProjectIdAndWorkspaceWorkspaceIdAndUserUserId(
                        projectId, workspaceId, userId);
    }

    // Existing workspace-specific method
    public List<Project> getProjectsByWorkspaceId(Integer workspaceId) {
        return projectRepository.findByWorkspaceWorkspaceId(workspaceId);
    }

    // Existing workspace-specific method
    public Optional<Project> getProjectByIdAndWorkspaceId(
            Integer projectId,
            Integer workspaceId) {

        return projectRepository.findByProjectIdAndWorkspaceWorkspaceId(
                projectId, workspaceId);
    }

    // Delete project and its tasks
    @Transactional
    public void deleteProject(Project project) {

        int projectId = project.getProjectId();

        // Get all tasks belonging to this project
        List<Task> tasks =
                taskRepository.findByProject_ProjectId(projectId);

        // Delete all tasks
        taskRepository.deleteAll(tasks);

        // Finally delete project
        projectRepository.delete(project);
    }
}