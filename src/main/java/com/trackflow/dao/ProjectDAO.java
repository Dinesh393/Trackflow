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

    // Get projects by workspace ID
    public List<Project> getProjectsByWorkspaceId(Integer workspaceId) {
        return projectRepository.findByWorkspaceWorkspaceId(workspaceId);
    }

    // Get project by ID and workspace ID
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