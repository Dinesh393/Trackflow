package com.trackflow.repository;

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
}