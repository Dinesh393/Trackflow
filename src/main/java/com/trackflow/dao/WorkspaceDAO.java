package com.trackflow.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.Workspace;
import com.trackflow.repository.ActivityRepository;
import com.trackflow.repository.WorkspaceRepository;

@Repository
public class WorkspaceDAO {

    private final WorkspaceRepository workspaceRepository;
    private final ActivityRepository activityRepository;

    public WorkspaceDAO(
            WorkspaceRepository workspaceRepository,
            ActivityRepository activityRepository) {

        this.workspaceRepository = workspaceRepository;
        this.activityRepository = activityRepository;
    }

    // Save workspace
    public Workspace saveWorkspace(Workspace workspace) {
        return workspaceRepository.save(workspace);
    }

    // Get all workspaces of a user
    public List<Workspace> getWorkspacesByUserId(Integer userId) {
        return workspaceRepository.findByUserUserId(userId);
    }

    // Get workspace by ID and user ID
    public Optional<Workspace> getWorkspaceByIdAndUserId(
            Integer workspaceId, Integer userId) {

        return workspaceRepository.findByWorkspaceIdAndUserUserId(
                workspaceId, userId);
    }

    // Delete workspace
    public void deleteWorkspace(Workspace workspace) {

        // Delete all activities belonging to this workspace
        activityRepository.deleteByWorkspace_WorkspaceId(
                workspace.getWorkspaceId());

        // Delete workspace
        // JPA cascades deletion to projects and their tasks
        workspaceRepository.delete(workspace);
    }

    // Check whether workspace exists
    public boolean existsById(Integer workspaceId) {
        return workspaceRepository.existsById(workspaceId);
    }

}