package com.trackflow.repository;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Workspace;

public interface WorkspaceRepository extends JpaRepository<Workspace, Integer>{
	List<Workspace> findByUserUserId(Integer userId);

	Optional<Workspace> findByWorkspaceIdAndUserUserId(
	    Integer workspaceId, Integer userId
	);

    // Used when a user deletes their account
    @Modifying
    @Query("delete from Workspace e where e.user.userId = :userId")
    void deleteAllOfUser(@Param("userId") int userId);
}
