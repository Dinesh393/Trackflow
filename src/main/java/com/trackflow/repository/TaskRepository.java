package com.trackflow.repository;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Task;

public interface TaskRepository extends JpaRepository<Task, Integer> {

    List<Task> findByProject_ProjectId(int projectId);

    Optional<Task> findByTaskIdAndProject_ProjectId(int taskId, int projectId);

    List<Task> findByProject_User_UserId(int userId);
    
    Optional<Task> findByTaskIdAndProject_User_UserId(
            int taskId,
            int userId
    );

    // Used when a user deletes their account
    @Modifying
    @Query("delete from Task t where t.project in (select p from Project p where p.user.userId = :userId)")
    void deleteAllOfUser(@Param("userId") int userId);
}
