
package com.trackflow.service;

import com.trackflow.entity.WorkspaceMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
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

    // AUTHENTICATED USER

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

        // Fetch all user data, including standalone projects.

        List<Workspace> workspaces =
                analyticsDAO.getWorkspacesByUserId(user.getUserId());

        List<Project> projects =
                analyticsDAO.getProjectsByUserId(user.getUserId());

        List<Task> tasks =
                analyticsDAO.getTasksByUserId(user.getUserId());

        // Group tasks by project.

        Map<Integer, List<Task>> tasksByProject = new HashMap<>();

        for (Task task : tasks) {

            if (task.getProject() == null) {
                continue;
            }

            Integer projectId = task.getProject().getProjectId();

            tasksByProject
                    .computeIfAbsent(projectId, key -> new ArrayList<>())
                    .add(task);
        }

        // Initialize task status counts.

        Map<TaskStatus, Integer> statusCounts =
                new EnumMap<>(TaskStatus.class);

        for (TaskStatus status : TaskStatus.values()) {
            statusCounts.put(status, 0);
        }

        // Initialize task priority counts.

        Map<TaskPriority, Integer> priorityCounts =
                new EnumMap<>(TaskPriority.class);

        for (TaskPriority priority : TaskPriority.values()) {
            priorityCounts.put(priority, 0);
        }

        // Productivity trend counts.

        Map<LocalDate, Integer> dailyTaskCounts = new HashMap<>();

        int completedTasks = 0;
        int overdueTasks = 0;
        int dueToday = 0;
        int upcomingTasks = 0;

        LocalDate upcomingLimit = today.plusDays(7);

        // Calculate task statistics.

        for (Task task : tasks) {

            if (task.getStatus() != null) {

                statusCounts.merge(
                        task.getStatus(), 1, Integer::sum);
            }

            if (task.getPriority() != null) {

                priorityCounts.merge(
                        task.getPriority(), 1, Integer::sum);
            }

            if (task.getStatus() == TaskStatus.COMPLETED) {
                completedTasks++;
            }

            // Productivity trend: tasks created per day.

            if (task.getCreatedAt() != null) {

                LocalDate createdDate =
                        task.getCreatedAt().toLocalDate();

                if (!createdDate.isBefore(today.minusDays(6))
                        && !createdDate.isAfter(today)) {

                    dailyTaskCounts.merge(
                            createdDate, 1, Integer::sum);
                }
            }

            // Deadline statistics.

            if (task.getDueDate() != null
                    && task.getStatus() != TaskStatus.COMPLETED) {

                LocalDate dueDate = task.getDueDate();

                if (dueDate.isBefore(today)) {

                    overdueTasks++;

                } else if (dueDate.isEqual(today)) {

                    dueToday++;

                } else if (!dueDate.isAfter(upcomingLimit)) {

                    upcomingTasks++;
                }
            }
        }

        // Build analytics response.

        AnalyticsResponse response = new AnalyticsResponse();

        response.setGeneratedAt(LocalDateTime.now());

        response.setOverview(
                buildOverview(
                        workspaces.size(),
                        projects.size(),
                        tasks.size(),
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
                buildProductivityTrend(dailyTaskCounts, today)
        );

        response.setDeadlines(
                buildDeadlineOverview(
                        overdueTasks,
                        dueToday,
                        upcomingTasks
                )
        );

        response.setProjectProgress(
                buildProjectProgress(projects, tasksByProject)
        );

        response.setWorkspaceInsights(
                buildWorkspaceInsights(workspaces.stream()
                        .filter(w -> w.getMode() == WorkspaceMode.PROJECT_MANAGEMENT)
                        .toList(), projects, tasksByProject)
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
            Map<LocalDate, Integer> dailyTaskCounts,
            LocalDate today) {

        List<DailyTaskCount> result = new ArrayList<>();

        for (int i = 6; i >= 0; i--) {

            LocalDate date = today.minusDays(i);

            int count = dailyTaskCounts.getOrDefault(date, 0);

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
            Map<Integer, List<Task>> tasksByProject) {

        List<ProjectProgress> result = new ArrayList<>();

        for (Project project : projects) {

            List<Task> projectTasks =
                    tasksByProject.getOrDefault(
                            project.getProjectId(),
                            new ArrayList<>()
                    );

            int totalTasks = projectTasks.size();
            int completedTasks = 0;

            for (Task task : projectTasks) {

                if (task.getStatus() == TaskStatus.COMPLETED) {
                    completedTasks++;
                }
            }

            ProjectProgress progress = new ProjectProgress();

            progress.setProjectId(project.getProjectId());
            progress.setProjectName(project.getProjectName());

            // Standalone projects do not have a workspace.

            progress.setWorkspaceName(
                    project.getWorkspace() != null
                            ? project.getWorkspace().getWorkspaceName()
                            : null
            );

            progress.setStatus(
                    project.getStatus() != null
                            ? project.getStatus().name()
                            : null
            );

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
            Map<Integer, List<Task>> tasksByProject) {

        List<WorkspaceInsight> result = new ArrayList<>();

        // Group workspace statistics.

        Map<Integer, Integer> projectCounts = new HashMap<>();
        Map<Integer, Integer> taskCounts = new HashMap<>();
        Map<Integer, Integer> completedTaskCounts = new HashMap<>();

        for (Project project : projects) {

            if (project.getWorkspace() == null) {
                continue;
            }

            Integer workspaceId =
                    project.getWorkspace().getWorkspaceId();

            projectCounts.merge(workspaceId, 1, Integer::sum);

            List<Task> projectTasks =
                    tasksByProject.getOrDefault(
                            project.getProjectId(),
                            new ArrayList<>()
                    );

            for (Task task : projectTasks) {

                taskCounts.merge(workspaceId, 1, Integer::sum);

                if (task.getStatus() == TaskStatus.COMPLETED) {

                    completedTaskCounts.merge(
                            workspaceId, 1, Integer::sum);
                }
            }
        }

        // Build workspace insights.

        for (Workspace workspace : workspaces) {

            Integer workspaceId = workspace.getWorkspaceId();

            int totalProjects =
                    projectCounts.getOrDefault(workspaceId, 0);

            int totalTasks =
                    taskCounts.getOrDefault(workspaceId, 0);

            int completedTasks =
                    completedTaskCounts.getOrDefault(workspaceId, 0);

            WorkspaceInsight insight = new WorkspaceInsight();

            insight.setWorkspaceId(workspaceId);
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
