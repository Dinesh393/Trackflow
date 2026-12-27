
package com.trackflow.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.ActivityDAO;
import com.trackflow.dao.ProjectDAO;
import com.trackflow.dao.TaskDAO;
import com.trackflow.dto.report.ReportActivityData;
import com.trackflow.dto.report.ReportProjectData;
import com.trackflow.dto.report.ReportSourceData;
import com.trackflow.dto.report.ReportTaskData;
import com.trackflow.entity.Activity;
import com.trackflow.entity.Project;
import com.trackflow.entity.Task;
import com.trackflow.entity.User;

@Service
@Transactional(readOnly = true)
public class ReportDataService {

    private final ActivityDAO activityDAO;
    private final ProjectDAO projectDAO;
    private final TaskDAO taskDAO;

    public ReportDataService(
            ActivityDAO activityDAO,
            ProjectDAO projectDAO,
            TaskDAO taskDAO) {

        this.activityDAO = activityDAO;
        this.projectDAO = projectDAO;
        this.taskDAO = taskDAO;
    }

    // DAILY LOG REPORT

    public ReportSourceData getDailyLogData(YearMonth month) {

        User user = getAuthenticatedUser();

        validateMonth(month, user);

        ReportSourceData reportData = new ReportSourceData();

        reportData.setMonth(month.toString());

        reportData.setActivities(
                getActivitiesForMonth(user.getUserId(), month)
        );

        return reportData;
    }

    // WORKFLOW REPORT

    public ReportSourceData getWorkflowData(YearMonth month) {

        User user = getAuthenticatedUser();

        validateMonth(month, user);

        ReportSourceData reportData = new ReportSourceData();

        reportData.setMonth(month.toString());

        reportData.setActivities(
                getActivitiesForMonth(user.getUserId(), month)
        );

        return reportData;
    }

    // PROJECT REPORT

    public ReportSourceData getProjectData(Integer projectId) {

        User user = getAuthenticatedUser();

        if (projectId == null || projectId <= 0) {
            throw new IllegalArgumentException("Invalid project ID.");
        }

        Project project = projectDAO
                .getProjectByIdAndUserId(
                        projectId,
                        user.getUserId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found.")
                );

        List<ReportTaskData> tasks = taskDAO
                .getTasksByProjectId(projectId)
                .stream()
                .map(this::convertTask)
                .toList();

        ReportSourceData reportData = new ReportSourceData();

        reportData.setProjects(
                List.of(convertProject(project))
        );

        reportData.setTasks(tasks);

        return reportData;
    }

    // TASK REPORT

    public ReportSourceData getTaskData(Integer taskId) {

        User user = getAuthenticatedUser();

        if (taskId == null || taskId <= 0) {
            throw new IllegalArgumentException("Invalid task ID.");
        }

        Task task = taskDAO
                .getTaskByIdAndUserId(
                        taskId,
                        user.getUserId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found.")
                );

        Project project = task.getProject();

        if (project == null) {
            throw new IllegalStateException(
                    "The selected task has no associated project."
            );
        }

        ReportSourceData reportData = new ReportSourceData();

        reportData.setProjects(
                List.of(convertProject(project))
        );

        reportData.setTasks(
                List.of(convertTask(task))
        );

        return reportData;
    }

    // MONTHLY ACTIVITY RETRIEVAL

    private List<ReportActivityData> getActivitiesForMonth(
            int userId,
            YearMonth month) {

        LocalDate startDate = month.atDay(1);
        LocalDate endDate = month.atEndOfMonth();

        return activityDAO
                .getActivitiesByUserIdAndDateRange(
                        userId,
                        startDate,
                        endDate
                )
                .stream()
                .map(this::convertActivity)
                .toList();
    }

    // MONTH VALIDATION

    private void validateMonth(YearMonth month, User user) {

        if (month == null) {
            throw new IllegalArgumentException(
                    "Report month is required."
            );
        }

        if (user.getApplicationStartDate() == null) {
            throw new IllegalStateException(
                    "Application start date is not configured."
            );
        }

        // Logs can be back-dated, so earlier months can hold data too.
        YearMonth firstAvailableMonth = YearMonth.from(
                user.getApplicationStartDate()
                        .minusDays(ActivityService.BACKDATE_DAYS));

        YearMonth currentMonth = YearMonth.now();

        if (month.isBefore(firstAvailableMonth)
                || month.isAfter(currentMonth)) {

            throw new IllegalArgumentException(
                    "Selected month is outside the available reporting period."
            );
        }
    }

    // AUTHENTICATED USER

    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User user)) {

            throw new IllegalStateException(
                    "Authenticated user not found."
            );
        }

        return user;
    }

    // DTO CONVERSION

    private ReportActivityData convertActivity(Activity activity) {

        return new ReportActivityData(
                activity.getTitle(),
                activity.getDescription(),
                activity.getActivityDate(),
                activity.getNotes()
        );
    }

    private ReportProjectData convertProject(Project project) {

        return new ReportProjectData(
                project.getProjectName(),
                project.getDescription(),
                project.getStatus() != null
                        ? project.getStatus().toString()
                        : null,
                project.getStartDate(),
                project.getDueDate()
        );
    }

    private ReportTaskData convertTask(Task task) {

        return new ReportTaskData(
                task.getTaskTitle(),
                task.getDescription(),
                task.getProject().getProjectName(),
                task.getStatus() != null
                        ? task.getStatus().toString()
                        : null,
                task.getPriority() != null
                        ? task.getPriority().toString()
                        : null,
                task.getStartDate(),
                task.getDueDate()
        );
    }
}
