package com.trackflow.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.Task;

public interface TaskRepository extends JpaRepository<Task, Integer>{
	List<Task> findByProject_ProjectId(int projectId);

}
