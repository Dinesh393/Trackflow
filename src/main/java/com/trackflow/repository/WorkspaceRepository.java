package com.trackflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Workspace;

public interface WorkspaceRepository extends JpaRepository<Workspace, Integer>{
	List<Workspace> findByUserUserId(Integer userId);

	Optional<Workspace> findByWorkspaceIdAndUserUserId(
	    Integer workspaceId, Integer userId
	);
}
