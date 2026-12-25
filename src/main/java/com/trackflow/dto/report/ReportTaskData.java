package com.trackflow.dto.report;

import java.time.LocalDate;

public class ReportTaskData {

    private String taskTitle;
    private String description;
    private String projectName;
    private String currentStatus;
    private String priority;
    private LocalDate startDate;
    private LocalDate dueDate;

    public ReportTaskData() {
    }

    public ReportTaskData(
            String taskTitle,
            String description,
            String projectName,
            String currentStatus,
            String priority,
            LocalDate startDate,
            LocalDate dueDate) {

        this.taskTitle = taskTitle;
        this.description = description;
        this.projectName = projectName;
        this.currentStatus = currentStatus;
        this.priority = priority;
        this.startDate = startDate;
        this.dueDate = dueDate;
    }

    public String getTaskTitle() {
        return taskTitle;
    }

    public String getDescription() {
        return description;
    }

    public String getProjectName() {
        return projectName;
    }

    public String getCurrentStatus() {
        return currentStatus;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }
}