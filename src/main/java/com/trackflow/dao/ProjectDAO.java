package com.trackflow.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.Project;
import com.trackflow.repository.ProjectRepository;

@Repository
public class ProjectDAO {

    private final ProjectRepository projectRepository;

    public ProjectDAO(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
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
        projectRepository.delete(project);
    }
    
    public Optional<Project> getProjectByIdAndWorkspaceId(int projectId, int workspaceId) {
        return projectRepository.findByProjectIdAndWorkspaceWorkspaceId(projectId, workspaceId);
    }
}