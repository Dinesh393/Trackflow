package com.trackflow.dto.report;

import java.util.List;

public class ReportSourceData {

    private String month;
    private List<ReportActivityData> activities;
    private List<ReportProjectData> projects;
    private List<ReportTaskData> tasks;

    public ReportSourceData() {
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public List<ReportActivityData> getActivities() {
        return activities;
    }

    public void setActivities(List<ReportActivityData> activities) {
        this.activities = activities;
    }

    public List<ReportProjectData> getProjects() {
        return projects;
    }

    public void setProjects(List<ReportProjectData> projects) {
        this.projects = projects;
    }

    public List<ReportTaskData> getTasks() {
        return tasks;
    }

    public void setTasks(List<ReportTaskData> tasks) {
        this.tasks = tasks;
    }
}