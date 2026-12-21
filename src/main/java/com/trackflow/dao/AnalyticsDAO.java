package com.trackflow.dao;

import java.util.List;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.Workspace;
import com.trackflow.entity.Project;
import com.trackflow.entity.Task;

@Repository
public class AnalyticsDAO {

    private final WorkspaceDAO workspaceDAO;
    private final ProjectDAO projectDAO;
    private final TaskDAO taskDAO;

    public AnalyticsDAO(
            WorkspaceDAO workspaceDAO,
            ProjectDAO projectDAO,
            TaskDAO taskDAO) {

        this.workspaceDAO = workspaceDAO;
        this.projectDAO = projectDAO;
        this.taskDAO = taskDAO;
    }

    public List<Workspace> getWorkspacesByUserId(int userId) {

        return workspaceDAO.getWorkspacesByUserId(userId);
    }

    public List<Project> getProjectsByWorkspaceId(int workspaceId) {

        return projectDAO.getProjectsByWorkspaceId(workspaceId);
    }

    public List<Task> getTasksByProjectId(int projectId) {

        return taskDAO.getTasksByProjectId(projectId);
    }
}