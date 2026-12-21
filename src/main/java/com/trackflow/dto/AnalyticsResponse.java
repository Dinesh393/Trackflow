package com.trackflow.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AnalyticsResponse {

    private LocalDateTime generatedAt;

    private Overview overview;

    private List<StatusCount> taskStatusBreakdown;

    private List<PriorityCount> priorityBreakdown;

    private List<DailyTaskCount> productivityTrend;

    private DeadlineOverview deadlines;

    private List<ProjectProgress> projectProgress;

    private List<WorkspaceInsight> workspaceInsights;

    public AnalyticsResponse() {
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public Overview getOverview() {
        return overview;
    }

    public void setOverview(Overview overview) {
        this.overview = overview;
    }

    public List<StatusCount> getTaskStatusBreakdown() {
        return taskStatusBreakdown;
    }

    public void setTaskStatusBreakdown(List<StatusCount> taskStatusBreakdown) {
        this.taskStatusBreakdown = taskStatusBreakdown;
    }

    public List<PriorityCount> getPriorityBreakdown() {
        return priorityBreakdown;
    }

    public void setPriorityBreakdown(List<PriorityCount> priorityBreakdown) {
        this.priorityBreakdown = priorityBreakdown;
    }

    public List<DailyTaskCount> getProductivityTrend() {
        return productivityTrend;
    }

    public void setProductivityTrend(List<DailyTaskCount> productivityTrend) {
        this.productivityTrend = productivityTrend;
    }

    public DeadlineOverview getDeadlines() {
        return deadlines;
    }

    public void setDeadlines(DeadlineOverview deadlines) {
        this.deadlines = deadlines;
    }

    public List<ProjectProgress> getProjectProgress() {
        return projectProgress;
    }

    public void setProjectProgress(List<ProjectProgress> projectProgress) {
        this.projectProgress = projectProgress;
    }

    public List<WorkspaceInsight> getWorkspaceInsights() {
        return workspaceInsights;
    }

    public void setWorkspaceInsights(List<WorkspaceInsight> workspaceInsights) {
        this.workspaceInsights = workspaceInsights;
    }

    // OVERVIEW

    public static class Overview {

        private int totalWorkspaces;
        private int totalProjects;
        private int totalTasks;
        private int completedTasks;
        private double completionPercentage;

        public Overview() {
        }

        public int getTotalWorkspaces() {
            return totalWorkspaces;
        }

        public void setTotalWorkspaces(int totalWorkspaces) {
            this.totalWorkspaces = totalWorkspaces;
        }

        public int getTotalProjects() {
            return totalProjects;
        }

        public void setTotalProjects(int totalProjects) {
            this.totalProjects = totalProjects;
        }

        public int getTotalTasks() {
            return totalTasks;
        }

        public void setTotalTasks(int totalTasks) {
            this.totalTasks = totalTasks;
        }

        public int getCompletedTasks() {
            return completedTasks;
        }

        public void setCompletedTasks(int completedTasks) {
            this.completedTasks = completedTasks;
        }

        public double getCompletionPercentage() {
            return completionPercentage;
        }

        public void setCompletionPercentage(double completionPercentage) {
            this.completionPercentage = completionPercentage;
        }
    }

    // TASK STATUS

    public static class StatusCount {

        private String status;
        private int count;

        public StatusCount() {
        }

        public StatusCount(String status, int count) {
            this.status = status;
            this.count = count;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public int getCount() {
            return count;
        }

        public void setCount(int count) {
            this.count = count;
        }
    }

    // TASK PRIORITY

    public static class PriorityCount {

        private String priority;
        private int count;

        public PriorityCount() {
        }

        public PriorityCount(String priority, int count) {
            this.priority = priority;
            this.count = count;
        }

        public String getPriority() {
            return priority;
        }

        public void setPriority(String priority) {
            this.priority = priority;
        }

        public int getCount() {
            return count;
        }

        public void setCount(int count) {
            this.count = count;
        }
    }

    // PRODUCTIVITY TREND

    public static class DailyTaskCount {

        private LocalDate date;
        private int tasksCreated;

        public DailyTaskCount() {
        }

        public DailyTaskCount(LocalDate date, int tasksCreated) {
            this.date = date;
            this.tasksCreated = tasksCreated;
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public int getTasksCreated() {
            return tasksCreated;
        }

        public void setTasksCreated(int tasksCreated) {
            this.tasksCreated = tasksCreated;
        }
    }

    // DEADLINES

    public static class DeadlineOverview {

        private int overdueTasks;
        private int dueToday;
        private int upcomingTasks;

        public DeadlineOverview() {
        }

        public int getOverdueTasks() {
            return overdueTasks;
        }

        public void setOverdueTasks(int overdueTasks) {
            this.overdueTasks = overdueTasks;
        }

        public int getDueToday() {
            return dueToday;
        }

        public void setDueToday(int dueToday) {
            this.dueToday = dueToday;
        }

        public int getUpcomingTasks() {
            return upcomingTasks;
        }

        public void setUpcomingTasks(int upcomingTasks) {
            this.upcomingTasks = upcomingTasks;
        }
    }

    // PROJECT PROGRESS

    public static class ProjectProgress {

        private int projectId;
        private String projectName;
        private String workspaceName;
        private String status;
        private LocalDate dueDate;
        private int totalTasks;
        private int completedTasks;
        private double progressPercentage;

        public ProjectProgress() {
        }

        public int getProjectId() {
            return projectId;
        }

        public void setProjectId(int projectId) {
            this.projectId = projectId;
        }

        public String getProjectName() {
            return projectName;
        }

        public void setProjectName(String projectName) {
            this.projectName = projectName;
        }

        public String getWorkspaceName() {
            return workspaceName;
        }

        public void setWorkspaceName(String workspaceName) {
            this.workspaceName = workspaceName;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public LocalDate getDueDate() {
            return dueDate;
        }

        public void setDueDate(LocalDate dueDate) {
            this.dueDate = dueDate;
        }

        public int getTotalTasks() {
            return totalTasks;
        }

        public void setTotalTasks(int totalTasks) {
            this.totalTasks = totalTasks;
        }

        public int getCompletedTasks() {
            return completedTasks;
        }

        public void setCompletedTasks(int completedTasks) {
            this.completedTasks = completedTasks;
        }

        public double getProgressPercentage() {
            return progressPercentage;
        }

        public void setProgressPercentage(double progressPercentage) {
            this.progressPercentage = progressPercentage;
        }
    }

    // WORKSPACE INSIGHTS

    public static class WorkspaceInsight {

        private int workspaceId;
        private String workspaceName;
        private int totalProjects;
        private int totalTasks;
        private int completedTasks;
        private double progressPercentage;

        public WorkspaceInsight() {
        }

        public int getWorkspaceId() {
            return workspaceId;
        }

        public void setWorkspaceId(int workspaceId) {
            this.workspaceId = workspaceId;
        }

        public String getWorkspaceName() {
            return workspaceName;
        }

        public void setWorkspaceName(String workspaceName) {
            this.workspaceName = workspaceName;
        }

        public int getTotalProjects() {
            return totalProjects;
        }

        public void setTotalProjects(int totalProjects) {
            this.totalProjects = totalProjects;
        }

        public int getTotalTasks() {
            return totalTasks;
        }

        public void setTotalTasks(int totalTasks) {
            this.totalTasks = totalTasks;
        }

        public int getCompletedTasks() {
            return completedTasks;
        }

        public void setCompletedTasks(int completedTasks) {
            this.completedTasks = completedTasks;
        }

        public double getProgressPercentage() {
            return progressPercentage;
        }

        public void setProgressPercentage(double progressPercentage) {
            this.progressPercentage = progressPercentage;
        }
    }
}