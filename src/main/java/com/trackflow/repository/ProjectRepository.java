package com.trackflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Project;

public interface ProjectRepository extends JpaRepository<Project, Integer> {

    List<Project> findByWorkspaceWorkspaceId(Integer workspaceId);

    Optional<Project> findByProjectIdAndWorkspaceWorkspaceId(
            Integer projectId, Integer workspaceId);

}