package com.trackflow.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.Task;
import com.trackflow.repository.TaskRepository;

@Repository
public class TaskDAO {

    private final TaskRepository taskRepository;

    public TaskDAO(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public Task saveTask(Task task) {
        return taskRepository.save(task);
    }

    public List<Task> getTasksByProjectId(int projectId) {
        return taskRepository.findByProject_ProjectId(projectId);
    }

    public Optional<Task> getTaskByIdAndProjectId(int taskId, int projectId) {
        return taskRepository.findByTaskIdAndProject_ProjectId(taskId, projectId);
    }

    public Optional<Task> getTaskByIdAndUserId(
            int taskId,
            int userId) {

        return taskRepository
                .findByTaskIdAndProject_User_UserId(taskId, userId);
    }
    
    public void deleteTask(Task task) {
        taskRepository.delete(task);
    }
    
    public List<Task> getTasksByUserId(int userId) {
        return taskRepository.findByProject_User_UserId(userId);
    }
}