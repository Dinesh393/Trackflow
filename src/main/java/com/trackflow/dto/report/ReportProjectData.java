package com.trackflow.dto.report;

import java.time.LocalDate;

public class ReportProjectData {

    private String projectName;
    private String description;
    private String currentStatus;
    private LocalDate startDate;
    private LocalDate dueDate;

    public ReportProjectData() {
    }

    public ReportProjectData(
            String projectName,
            String description,
            String currentStatus,
            LocalDate startDate,
            LocalDate dueDate) {

        this.projectName = projectName;
        this.description = description;
        this.currentStatus = currentStatus;
        this.startDate = startDate;
        this.dueDate = dueDate;
    }

    public String getProjectName() {
        return projectName;
    }

    public String getDescription() {
        return description;
    }

    public String getCurrentStatus() {
        return currentStatus;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }
}