package com.trackflow.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.Project;
import com.trackflow.entity.Task;
import com.trackflow.repository.ActivityRepository;
import com.trackflow.repository.ProjectRepository;
import com.trackflow.repository.TaskRepository;

@Repository
public class ProjectDAO {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final ActivityRepository activityRepository;

    public ProjectDAO(
            ProjectRepository projectRepository,
            TaskRepository taskRepository,
            ActivityRepository activityRepository) {

        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.activityRepository = activityRepository;
    }

    public Project saveProject(Project project) {
        return projectRepository.save(project);
    }

    public List<Project> getProjectsByWorkspaceId(Integer workspaceId) {
        return projectRepository.findByWorkspaceWorkspaceId(workspaceId);
    }

    public Optional<Project> getProjectByIdAndWorkspaceId(
            Integer projectId, Integer workspaceId) {

        return projectRepository.findByProjectIdAndWorkspaceWorkspaceId(
                projectId, workspaceId);
    }

    public void deleteProject(Project project) {

        int projectId = project.getProjectId();

        // Get all tasks belonging to this project
        List<Task> tasks = taskRepository.findByProject_ProjectId(projectId);

        // Delete activities associated with the project
        activityRepository.deleteByProject_ProjectId(projectId);

        // Delete activities associated with individual tasks
        for (Task task : tasks) {
            activityRepository.deleteByTask_TaskId(task.getTaskId());
        }

        // Delete all tasks belonging to the project
        taskRepository.deleteAll(tasks);

        // Finally delete the project
        projectRepository.delete(project);
    }

}