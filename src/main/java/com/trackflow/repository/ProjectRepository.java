package com.trackflow.repository;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Project;

public interface ProjectRepository extends JpaRepository<Project, Integer> {

    // Workspace-specific projects
    List<Project> findByWorkspaceWorkspaceId(Integer workspaceId);

    Optional<Project> findByProjectIdAndWorkspaceWorkspaceId(
            Integer projectId, Integer workspaceId);

    // All projects belonging to a user
    List<Project> findByUserUserId(Integer userId);

    // Find a project belonging to a specific user
    Optional<Project> findByProjectIdAndUserUserId(
            Integer projectId, Integer userId);

    // Projects belonging to a user within a specific workspace
    List<Project> findByWorkspaceWorkspaceIdAndUserUserId(
            Integer workspaceId, Integer userId);

    // Find a project belonging to a user within a specific workspace
    Optional<Project> findByProjectIdAndWorkspaceWorkspaceIdAndUserUserId(
            Integer projectId, Integer workspaceId, Integer userId);

    // Used when a user deletes their account
    @Modifying
    @Query("delete from Project e where e.user.userId = :userId")
    void deleteAllOfUser(@Param("userId") int userId);
}
