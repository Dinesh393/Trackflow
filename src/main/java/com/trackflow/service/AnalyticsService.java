package com.trackflow.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.AnalyticsDAO;
import com.trackflow.dto.AnalyticsResponse;
import com.trackflow.dto.AnalyticsResponse.DailyTaskCount;
import com.trackflow.dto.AnalyticsResponse.DeadlineOverview;
import com.trackflow.dto.AnalyticsResponse.Overview;
import com.trackflow.dto.AnalyticsResponse.PriorityCount;
import com.trackflow.dto.AnalyticsResponse.ProjectProgress;
import com.trackflow.dto.AnalyticsResponse.StatusCount;
import com.trackflow.dto.AnalyticsResponse.WorkspaceInsight;
import com.trackflow.entity.Project;
import com.trackflow.entity.ProjectStatus;
import com.trackflow.entity.Task;
import com.trackflow.entity.TaskPriority;
import com.trackflow.entity.TaskStatus;
import com.trackflow.entity.User;
import com.trackflow.entity.Workspace;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final AnalyticsDAO analyticsDAO;

    public AnalyticsService(AnalyticsDAO analyticsDAO) {
        this.analyticsDAO = analyticsDAO;
    }

    // Get authenticated user

    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User)) {

            throw new IllegalStateException("User is not authenticated");
        }

        return (User) authentication.getPrincipal();
    }

    // MAIN ANALYTICS METHOD

    public AnalyticsResponse getAnalytics() {

        User user = getAuthenticatedUser();

        LocalDate today = LocalDate.now();

        List<Workspace> workspaces =
                analyticsDAO.getWorkspacesByUserId(user.getUserId());

        List<Project> allProjects = new ArrayList<>();
        List<Task> allTasks = new ArrayList<>();

        Map<TaskStatus, Integer> statusCounts =
                new EnumMap<>(TaskStatus.class);

        Map<TaskPriority, Integer> priorityCounts =
                new EnumMap<>(TaskPriority.class);

        Map<ProjectStatus, Integer> projectStatusCounts =
                new EnumMap<>(ProjectStatus.class);

        for (TaskStatus status : TaskStatus.values()) {
            statusCounts.put(status, 0);
        }

        for (TaskPriority priority : TaskPriority.values()) {
            priorityCounts.put(priority, 0);
        }

        for (ProjectStatus status : ProjectStatus.values()) {
            projectStatusCounts.put(status, 0);
        }

        for (Workspace workspace : workspaces) {

            List<Project> projects =
                    analyticsDAO.getProjectsByWorkspaceId(
                            workspace.getWorkspaceId());

            allProjects.addAll(projects);

            for (Project project : projects) {

                projectStatusCounts.merge(
                        project.getStatus(), 1, Integer::sum);

                List<Task> tasks =
                        analyticsDAO.getTasksByProjectId(
                                project.getProjectId());

                allTasks.addAll(tasks);
            }
        }

        // Calculate task statistics

        int completedTasks = 0;
        int overdueTasks = 0;
        int dueToday = 0;
        int upcomingTasks = 0;

        LocalDate upcomingLimit = today.plusDays(7);

        for (Task task : allTasks) {

            statusCounts.merge(task.getStatus(), 1, Integer::sum);

            priorityCounts.merge(task.getPriority(), 1, Integer::sum);

            if (task.getStatus() == TaskStatus.COMPLETED) {
                completedTasks++;
            }

            if (task.getDueDate() != null
                    && task.getStatus() != TaskStatus.COMPLETED) {

                if (task.getDueDate().isBefore(today)) {
                    overdueTasks++;
                }

                else if (task.getDueDate().isEqual(today)) {
                    dueToday++;
                }

                else if (!task.getDueDate().isAfter(upcomingLimit)) {
                    upcomingTasks++;
                }
            }
        }

        // Build response

        AnalyticsResponse response = new AnalyticsResponse();

        response.setGeneratedAt(LocalDateTime.now());

        response.setOverview(
                buildOverview(
                        workspaces.size(),
                        allProjects.size(),
                        allTasks.size(),
                        completedTasks
                )
        );

        response.setTaskStatusBreakdown(
                buildStatusBreakdown(statusCounts)
        );

        response.setPriorityBreakdown(
                buildPriorityBreakdown(priorityCounts)
        );

        response.setProductivityTrend(
                buildProductivityTrend(allTasks, today)
        );

        response.setDeadlines(
                buildDeadlineOverview(
                        overdueTasks,
                        dueToday,
                        upcomingTasks
                )
        );

        response.setProjectProgress(
                buildProjectProgress(allProjects, allTasks)
        );

        response.setWorkspaceInsights(
                buildWorkspaceInsights(workspaces, allProjects, allTasks)
        );

        return response;
    }

    // OVERVIEW

    private Overview buildOverview(
            int totalWorkspaces,
            int totalProjects,
            int totalTasks,
            int completedTasks) {

        Overview overview = new Overview();

        overview.setTotalWorkspaces(totalWorkspaces);
        overview.setTotalProjects(totalProjects);
        overview.setTotalTasks(totalTasks);
        overview.setCompletedTasks(completedTasks);

        double percentage = totalTasks == 0
                ? 0
                : (completedTasks * 100.0) / totalTasks;

        overview.setCompletionPercentage(
                Math.round(percentage * 100.0) / 100.0
        );

        return overview;
    }

    // TASK STATUS BREAKDOWN

    private List<StatusCount> buildStatusBreakdown(
            Map<TaskStatus, Integer> counts) {

        List<StatusCount> result = new ArrayList<>();

        for (TaskStatus status : TaskStatus.values()) {

            result.add(
                    new StatusCount(
                            status.name(),
                            counts.getOrDefault(status, 0)
                    )
            );
        }

        return result;
    }

    // TASK PRIORITY BREAKDOWN

    private List<PriorityCount> buildPriorityBreakdown(
            Map<TaskPriority, Integer> counts) {

        List<PriorityCount> result = new ArrayList<>();

        for (TaskPriority priority : TaskPriority.values()) {

            result.add(
                    new PriorityCount(
                            priority.name(),
                            counts.getOrDefault(priority, 0)
                    )
            );
        }

        return result;
    }

    // PRODUCTIVITY TREND - LAST 7 DAYS

    private List<DailyTaskCount> buildProductivityTrend(
            List<Task> tasks,
            LocalDate today) {

        List<DailyTaskCount> result = new ArrayList<>();

        for (int i = 6; i >= 0; i--) {

            LocalDate date = today.minusDays(i);

            int count = 0;

            for (Task task : tasks) {

                if (task.getCreatedAt() != null
                        && task.getCreatedAt().toLocalDate().equals(date)) {

                    count++;
                }
            }

            result.add(new DailyTaskCount(date, count));
        }

        return result;
    }

    // DEADLINE OVERVIEW

    private DeadlineOverview buildDeadlineOverview(
            int overdueTasks,
            int dueToday,
            int upcomingTasks) {

        DeadlineOverview deadlines = new DeadlineOverview();

        deadlines.setOverdueTasks(overdueTasks);
        deadlines.setDueToday(dueToday);
        deadlines.setUpcomingTasks(upcomingTasks);

        return deadlines;
    }

    // PROJECT PROGRESS

    private List<ProjectProgress> buildProjectProgress(
            List<Project> projects,
            List<Task> tasks) {

        List<ProjectProgress> result = new ArrayList<>();

        for (Project project : projects) {

            int totalTasks = 0;
            int completedTasks = 0;

            for (Task task : tasks) {

                if (task.getProject().getProjectId()
                        == project.getProjectId()) {

                    totalTasks++;

                    if (task.getStatus() == TaskStatus.COMPLETED) {
                        completedTasks++;
                    }
                }
            }

            ProjectProgress progress = new ProjectProgress();

            progress.setProjectId(project.getProjectId());
            progress.setProjectName(project.getProjectName());
            progress.setWorkspaceName(
                    project.getWorkspace().getWorkspaceName()
            );
            progress.setStatus(project.getStatus().name());
            progress.setDueDate(project.getDueDate());

            progress.setTotalTasks(totalTasks);
            progress.setCompletedTasks(completedTasks);

            double percentage = totalTasks == 0
                    ? 0
                    : (completedTasks * 100.0) / totalTasks;

            progress.setProgressPercentage(
                    Math.round(percentage * 100.0) / 100.0
            );

            result.add(progress);
        }

        return result;
    }

    // WORKSPACE INSIGHTS

    private List<WorkspaceInsight> buildWorkspaceInsights(
            List<Workspace> workspaces,
            List<Project> projects,
            List<Task> tasks) {

        List<WorkspaceInsight> result = new ArrayList<>();

        for (Workspace workspace : workspaces) {

            int totalProjects = 0;
            int totalTasks = 0;
            int completedTasks = 0;

            for (Project project : projects) {

                if (project.getWorkspace().getWorkspaceId()
                        == workspace.getWorkspaceId()) {

                    totalProjects++;

                    for (Task task : tasks) {

                        if (task.getProject().getProjectId()
                                == project.getProjectId()) {

                            totalTasks++;

                            if (task.getStatus() == TaskStatus.COMPLETED) {
                                completedTasks++;
                            }
                        }
                    }
                }
            }

            WorkspaceInsight insight = new WorkspaceInsight();

            insight.setWorkspaceId(workspace.getWorkspaceId());
            insight.setWorkspaceName(workspace.getWorkspaceName());

            insight.setTotalProjects(totalProjects);
            insight.setTotalTasks(totalTasks);
            insight.setCompletedTasks(completedTasks);

            double percentage = totalTasks == 0
                    ? 0
                    : (completedTasks * 100.0) / totalTasks;

            insight.setProgressPercentage(
                    Math.round(percentage * 100.0) / 100.0
            );

            result.add(insight);
        }

        return result;
    }
}