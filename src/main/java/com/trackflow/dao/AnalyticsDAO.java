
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

    public List<Project> getProjectsByUserId(int userId) {

        return projectDAO.getProjectsByUserId(userId);
    }

    public List<Task> getTasksByUserId(int userId) {

        return taskDAO.getTasksByUserId(userId);
    }
}
