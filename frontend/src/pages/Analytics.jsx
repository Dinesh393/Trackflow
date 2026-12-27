
import { useCallback, useEffect, useState } from "react";

import {
    AlertCircle,
    AlertTriangle,
    BarChart3,
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    CircleDashed,
    Clock3,
    FolderKanban,
    Layers3,
    LoaderCircle,
    RefreshCw,
    Target,
    TrendingUp,
    Zap
} from "lucide-react";

import { apiRequest } from "../api/api";

import AnalyticsHighlights from "../components/AnalyticsHighlights";
import "./Analytics.css";


const STATUS_CONFIG = {
    TODO: {
        label: "To Do",
        className: "todo"
    },
    IN_PROGRESS: {
        label: "In Progress",
        className: "in-progress"
    },
    COMPLETED: {
        label: "Completed",
        className: "completed"
    },
    BLOCKED: {
        label: "Blocked",
        className: "blocked"
    }
};


const PRIORITY_CONFIG = {
    LOW: {
        label: "Minimal",
        className: "low"
    },
    MEDIUM: {
        label: "Moderate",
        className: "medium"
    },
    HIGH: {
        label: "Immediate",
        className: "high"
    },
};


function toNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
}


function clampPercentage(value) {
    return Math.min(100, Math.max(0, toNumber(value)));
}


function formatPercentage(value, decimals = 0) {
    return clampPercentage(value).toFixed(decimals);
}


function parseDate(dateValue) {
    if (!dateValue) return null;

    // Date-only values should be interpreted in local time.
    if (
        typeof dateValue === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ) {
        const [year, month, day] = dateValue.split("-").map(Number);
        const date = new Date(year, month - 1, day);

        return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(dateValue);

    return Number.isNaN(date.getTime()) ? null : date;
}


function formatDate(dateValue) {
    if (!dateValue) return "No due date";

    const date = parseDate(dateValue);

    if (!date) return "Invalid date";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


function formatDay(dateValue) {
    const date = parseDate(dateValue);

    if (!date) return "—";

    return date.toLocaleDateString("en-IN", {
        weekday: "short"
    });
}


function formatNumber(value) {
    return toNumber(value).toLocaleString("en-IN");
}


function getInitials(name) {
    return (name || "Workspace")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
}


function Analytics() {

    const [analytics, setAnalytics] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    const fetchAnalytics = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response = await apiRequest("/api/analytics");

            setAnalytics(response);

        } catch (err) {

            console.error("Analytics loading failed:", err);

            setError(
                err.message || "Unable to load analytics. Please try again."
            );

        } finally {

            setLoading(false);
        }

    }, []);


    useEffect(() => {

        fetchAnalytics();

    }, [fetchAnalytics]);


    const overview = analytics?.overview || {};

    const totalTasks = toNumber(overview.totalTasks);

    const completedTasks = toNumber(overview.completedTasks);

    const completionPercentage = clampPercentage(
        overview.completionPercentage
    );


    const taskStatus = Array.isArray(analytics?.taskStatusBreakdown)
        ? analytics.taskStatusBreakdown
        : [];

    const priorityData = Array.isArray(analytics?.priorityBreakdown)
        ? analytics.priorityBreakdown.filter(item => item.priority in PRIORITY_CONFIG)
        : [];

    const productivityData = Array.isArray(analytics?.productivityTrend)
        ? analytics.productivityTrend
        : [];

    const projectData = Array.isArray(analytics?.projectProgress)
        ? analytics.projectProgress
        : [];

    const workspaceData = Array.isArray(analytics?.workspaceInsights)
        ? analytics.workspaceInsights
        : [];


    const deadlines = analytics?.deadlines || {};


    const maxProductivity = Math.max(
        1,
        ...productivityData.map(item => toNumber(item.tasksCreated))
    );


    const totalCreatedThisWeek = productivityData.reduce(
        (total, item) => total + toNumber(item.tasksCreated),
        0
    );


    const completedStatusCount = taskStatus.reduce(
        (total, item) => (
            item.status === "COMPLETED"
                ? total + toNumber(item.count)
                : total
        ),
        0
    );


    const activeTasks = taskStatus
        .filter(item => ["TODO", "IN_PROGRESS"].includes(item.status))
        .reduce((total, item) => total + toNumber(item.count), 0);


    if (loading && !analytics) {

        return (
            <div className="analytics-loading" role="status">

                <LoaderCircle size={32} className="analytics-spinner" />

                <p>Preparing your analytics...</p>

                <span>Gathering your productivity insights</span>

            </div>
        );
    }


    if (error && !analytics) {

        return (
            <div className="analytics-error">

                <div className="analytics-error-icon">
                    <AlertTriangle size={25} />
                </div>

                <h2>Analytics unavailable</h2>

                <p>{error}</p>

                <button
                    type="button"
                    className="analytics-retry-button"
                    onClick={fetchAnalytics}
                    disabled={loading}
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "analytics-spinner" : ""}
                    />
                    Try again
                </button>

            </div>
        );
    }


    return (

        <div className="analytics-page">

            {/* HEADER */}

            <header className="analytics-header">

                <div>

                    <div className="analytics-eyebrow">
                        <span className="analytics-eyebrow-dot"></span>
                        YOUR PRODUCTIVITY
                    </div>

                    <h1>Analytics</h1>

                    <p>
                        Understand your progress, discover patterns
                        and stay on top of your work.
                    </p>

                </div>

                <button
                    type="button"
                    className="analytics-refresh-button"
                    onClick={fetchAnalytics}
                    disabled={loading}
                    aria-label="Refresh analytics"
                >

                    <RefreshCw
                        size={16}
                        className={loading ? "analytics-spinner" : ""}
                    />

                    <span>
                        {loading ? "Refreshing..." : "Refresh"}
                    </span>

                </button>

            </header>


            {/* REFRESH ERROR */}

            {error && analytics && (

                <div className="analytics-inline-error" role="alert">

                    <AlertCircle size={17} />

                    <span>{error} Your previously loaded data is still displayed.</span>

                    <button
                        type="button"
                        onClick={fetchAnalytics}
                        disabled={loading}
                    >
                        Retry
                    </button>

                </div>

            )}


            {/* OVERVIEW */}

            <section className="analytics-overview">

                <div className="analytics-section-heading">

                    <div>
                        <span className="analytics-section-label">
                            THE BIG PICTURE
                        </span>

                        <h2>Your overview</h2>
                    </div>

                    <span className="analytics-updated">
                        <Clock3 size={13} />
                        Live data
                    </span>

                </div>


                <div className="analytics-stat-grid">

                    <div className="analytics-stat-card">

                        <div className="analytics-stat-top">

                            <div className="analytics-stat-icon workspaces-icon">
                                <Layers3 size={19} />
                            </div>

                            <span className="analytics-stat-caption">
                                ORGANIZATION
                            </span>

                        </div>

                        <h3>{formatNumber(overview.totalWorkspaces)}</h3>

                        <p>Total workspaces</p>

                    </div>


                    <div className="analytics-stat-card">

                        <div className="analytics-stat-top">

                            <div className="analytics-stat-icon projects-icon">
                                <FolderKanban size={19} />
                            </div>

                            <span className="analytics-stat-caption">
                                PLANNING
                            </span>

                        </div>

                        <h3>{formatNumber(overview.totalProjects)}</h3>

                        <p>Total projects</p>

                    </div>


                    <div className="analytics-stat-card">

                        <div className="analytics-stat-top">

                            <div className="analytics-stat-icon tasks-icon">
                                <BriefcaseBusiness size={19} />
                            </div>

                            <span className="analytics-stat-caption">
                                WORKLOAD
                            </span>

                        </div>

                        <h3>{formatNumber(totalTasks)}</h3>

                        <p>Total tasks</p>

                    </div>


                    <div className="analytics-stat-card analytics-completion-card">

                        <div className="analytics-stat-top">

                            <div className="analytics-stat-icon completion-icon">
                                <Target size={19} />
                            </div>

                            <span className="analytics-stat-caption">
                                ACHIEVEMENT
                            </span>

                        </div>

                        <h3>{completionPercentage.toFixed(1)}%</h3>

                        <p>Task completion rate</p>

                        <div className="analytics-mini-progress">
                            <span
                                style={{
                                    width: `${completionPercentage}%`
                                }}
                            ></span>
                        </div>

                    </div>

                </div>

            </section>


            {/* PERFORMANCE */}

            <AnalyticsHighlights
                deadlines={deadlines}
                activeTasks={activeTasks}
                refreshKey={analytics?.generatedAt}
            />


            <section className="analytics-main-grid">

                {/* TASK STATUS */}

                <div className="analytics-panel">

                    <div className="analytics-panel-heading">

                        <div>

                            <span className="analytics-section-label">
                                TASK PERFORMANCE
                            </span>

                            <h2>Task distribution</h2>

                        </div>

                        <div className="analytics-heading-icon">
                            <BarChart3 size={19} />
                        </div>

                    </div>


                    <div className="analytics-status-summary">

                        <div>
                            <strong>{formatNumber(totalTasks)}</strong>
                            <span>Total tasks</span>
                        </div>

                        <div>
                            <strong>{formatNumber(completedStatusCount)}</strong>
                            <span>Completed</span>
                        </div>

                        <div>
                            <strong>{formatNumber(activeTasks)}</strong>
                            <span>Active</span>
                        </div>

                    </div>


                    {taskStatus.length === 0 ? (

                        <div className="analytics-inline-empty">
                            <CircleDashed size={20} />
                            <span>No task status data available yet.</span>
                        </div>

                    ) : (

                        <div className="analytics-status-list">

                            {taskStatus.map(item => {

                                const config =
                                    STATUS_CONFIG[item.status] || STATUS_CONFIG.TODO;

                                const count = toNumber(item.count);

                                const percentage = totalTasks > 0
                                    ? clampPercentage((count / totalTasks) * 100)
                                    : 0;

                                return (

                                    <div
                                        className="analytics-status-item"
                                        key={item.status}
                                    >

                                        <div className="analytics-status-info">

                                            <div className={`analytics-status-dot ${config.className}`}></div>

                                            <span>{config.label}</span>

                                            <strong>{formatNumber(count)}</strong>

                                        </div>

                                        <div className="analytics-progress-track">

                                            <span
                                                className={`analytics-progress-fill ${config.className}`}
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            ></span>

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    )}

                </div>


                {/* PRIORITY */}

                <div className="analytics-panel">

                    <div className="analytics-panel-heading">

                        <div>

                            <span className="analytics-section-label">
                                WORKLOAD DISTRIBUTION
                            </span>

                            <h2>Task priorities</h2>

                        </div>

                        <div className="analytics-heading-icon">
                            <Zap size={19} />
                        </div>

                    </div>


                    {priorityData.length === 0 ? (

                        <div className="analytics-inline-empty">
                            <Zap size={20} />
                            <span>No priority data available yet.</span>
                        </div>

                    ) : (

                        <div className="analytics-priority-list">

                            {priorityData.map(item => {

                                const config =
                                    PRIORITY_CONFIG[item.priority] ||
                                    PRIORITY_CONFIG.MEDIUM;

                                const count = toNumber(item.count);

                                const percentage = totalTasks > 0
                                    ? clampPercentage((count / totalTasks) * 100)
                                    : 0;

                                return (

                                    <div
                                        className="analytics-priority-item"
                                        key={item.priority}
                                    >

                                        <div className="analytics-priority-info">

                                            <span className={`analytics-priority-badge ${config.className}`}>
                                                {config.label}
                                            </span>

                                            <strong>{formatNumber(count)}</strong>

                                        </div>

                                        <div className="analytics-priority-track">

                                            <span
                                                className={`analytics-priority-fill ${config.className}`}
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            ></span>

                                        </div>

                                        <span className="analytics-priority-percentage">
                                            {percentage.toFixed(0)}%
                                        </span>

                                    </div>

                                );

                            })}

                        </div>

                    )}


                    <div className="analytics-priority-note">

                        <Zap size={16} />

                        <span>
                            Keep an eye on high-priority tasks.
                        </span>

                    </div>

                </div>

            </section>


            {/* PRODUCTIVITY + DEADLINES */}

            <section className="analytics-main-grid analytics-secondary-grid">

                {/* PRODUCTIVITY */}

                <div className="analytics-panel analytics-productivity-panel">

                    <div className="analytics-panel-heading">

                        <div>

                            <span className="analytics-section-label">
                                LAST 7 DAYS
                            </span>

                            <h2>Productivity trend</h2>

                            <p className="analytics-panel-description">
                                Tasks created each day
                            </p>

                        </div>

                        <div className="analytics-heading-icon">
                            <TrendingUp size={19} />
                        </div>

                    </div>


                    <div className="analytics-productivity-summary">

                        <div>
                            <strong>{formatNumber(totalCreatedThisWeek)}</strong>
                            <span>Tasks created this week</span>
                        </div>

                        <div className="analytics-productivity-badge">
                            <CalendarDays size={14} />
                            7 days
                        </div>

                    </div>


                    {productivityData.length === 0 ? (

                        <div className="analytics-inline-empty">
                            <TrendingUp size={20} />
                            <span>No productivity records available yet.</span>
                        </div>

                    ) : (

                        <div
                            className="analytics-chart"
                            role="img"
                            aria-label="Bar chart showing tasks created each day during the last seven days"
                        >

                            {productivityData.map(item => {

                                const count = toNumber(item.tasksCreated);

                                const height = count > 0
                                    ? Math.max(
                                        (count / maxProductivity) * 100,
                                        8
                                    )
                                    : 0;

                                return (

                                    <div
                                        className="analytics-chart-column"
                                        key={item.date}
                                    >

                                        <div className="analytics-chart-value">
                                            {count > 0 ? count : ""}
                                        </div>

                                        <div className="analytics-chart-bar-area">

                                            <div
                                                className={`analytics-chart-bar ${count > 0 ? "has-value" : ""}`}
                                                style={{
                                                    height: `${height}%`
                                                }}
                                                title={`${count} tasks created`}
                                            ></div>

                                        </div>

                                        <span className="analytics-chart-day">
                                            {formatDay(item.date)}
                                        </span>

                                    </div>

                                );

                            })}

                        </div>

                    )}

                </div>


                {/* DEADLINES */}

                <div className="analytics-panel analytics-deadline-panel">

                    <div className="analytics-panel-heading">

                        <div>

                            <span className="analytics-section-label">
                                STAY ON TRACK
                            </span>

                            <h2>Deadline overview</h2>

                        </div>

                        <div className="analytics-heading-icon">
                            <CalendarDays size={19} />
                        </div>

                    </div>


                    <div className="analytics-deadline-list">

                        <div className="analytics-deadline-item overdue">

                            <div className="analytics-deadline-icon">
                                <AlertCircle size={19} />
                            </div>

                            <div>
                                <strong>Overdue</strong>
                                <span>Past their due date</span>
                            </div>

                            <b>{formatNumber(deadlines.overdueTasks)}</b>

                        </div>


                        <div className="analytics-deadline-item today">

                            <div className="analytics-deadline-icon">
                                <Clock3 size={19} />
                            </div>

                            <div>
                                <strong>Due today</strong>
                                <span>Needs your attention today</span>
                            </div>

                            <b>{formatNumber(deadlines.dueToday)}</b>

                        </div>


                        <div className="analytics-deadline-item upcoming">

                            <div className="analytics-deadline-icon">
                                <CalendarDays size={19} />
                            </div>

                            <div>
                                <strong>Upcoming</strong>
                                <span>Due within 7 days</span>
                            </div>

                            <b>{formatNumber(deadlines.upcomingTasks)}</b>

                        </div>

                    </div>


                    <div className="analytics-deadline-note">

                        <AlertTriangle size={15} />

                        <span>
                            Prioritize overdue work to get back on track.
                        </span>

                    </div>

                </div>

            </section>


            {/* PROJECT PROGRESS */}

            <section className="analytics-panel analytics-project-panel">

                <div className="analytics-panel-heading">

                    <div>

                        <span className="analytics-section-label">
                            PROJECT PERFORMANCE
                        </span>

                        <h2>Project progress</h2>

                        <p className="analytics-panel-description">
                            Track completion across all your projects.
                        </p>

                    </div>

                    <div className="analytics-heading-icon">
                        <FolderKanban size={19} />
                    </div>

                </div>


                {projectData.length === 0 ? (

                    <div className="analytics-empty">

                        <FolderKanban size={27} />

                        <h3>No projects yet</h3>

                        <p>
                            Create a project and start adding tasks
                            to see your progress here.
                        </p>

                    </div>

                ) : (

                    <div className="analytics-project-grid">

                        {projectData.map(project => {

                            const progress = clampPercentage(
                                project.progressPercentage
                            );

                            const status = project.status || "NOT_STARTED";

                            const statusClass = status
                                .toLowerCase()
                                .replaceAll("_", "-");

                            return (

                                <div
                                    className="analytics-project-card"
                                    key={project.projectId}
                                >

                                    <div className="analytics-project-top">

                                        <div className="analytics-project-icon">
                                            <FolderKanban size={18} />
                                        </div>

                                        <span className={`analytics-project-status ${statusClass}`}>
                                            {status.replaceAll("_", " ")}
                                        </span>

                                    </div>


                                    <h3 title={project.projectName}>
                                        {project.projectName || "Untitled project"}
                                    </h3>

                                    <span className="analytics-project-workspace">
                                        {project.workspaceName || "Standalone project"}
                                    </span>


                                    <div className="analytics-project-progress-info">

                                        <span>Progress</span>

                                        <strong>
                                            {formatPercentage(progress)}%
                                        </strong>

                                    </div>


                                    <div className="analytics-project-progress-track">

                                        <span
                                            style={{
                                                width: `${progress}%`
                                            }}
                                        ></span>

                                    </div>


                                    <div className="analytics-project-footer">

                                        <span>
                                            <CheckCircle2 size={14} />
                                            {formatNumber(project.completedTasks)} completed
                                        </span>

                                        <span>
                                            {formatNumber(project.totalTasks)} tasks
                                        </span>

                                    </div>


                                    {project.dueDate && (

                                        <div className="analytics-project-due">

                                            <CalendarDays size={13} />

                                            Due {formatDate(project.dueDate)}

                                        </div>

                                    )}

                                </div>

                            );

                        })}

                    </div>

                )}

            </section>


            {/* WORKSPACE INSIGHTS */}

            <section className="analytics-panel analytics-workspace-panel">

                <div className="analytics-panel-heading">

                    <div>

                        <span className="analytics-section-label">
                            ORGANIZATION INSIGHTS
                        </span>

                        <h2>Workspace performance</h2>

                        <p className="analytics-panel-description">
                            See how work is distributed across your workspaces.
                        </p>

                    </div>

                    <div className="analytics-heading-icon">
                        <Layers3 size={19} />
                    </div>

                </div>


                {workspaceData.length === 0 ? (

                    <div className="analytics-empty">

                        <Layers3 size={27} />

                        <h3>No workspaces yet</h3>

                        <p>
                            Your workspace insights will appear here
                            once you create a workspace.
                        </p>

                    </div>

                ) : (

                    <div className="analytics-workspace-list">

                        {workspaceData.map(workspace => {

                            const progress = clampPercentage(
                                workspace.progressPercentage
                            );

                            return (

                                <div
                                    className="analytics-workspace-item"
                                    key={workspace.workspaceId}
                                >

                                    <div className="analytics-workspace-avatar">
                                        {getInitials(workspace.workspaceName)}
                                    </div>


                                    <div className="analytics-workspace-details">

                                        <div className="analytics-workspace-name-row">

                                            <strong>
                                                {workspace.workspaceName || "Untitled workspace"}
                                            </strong>

                                            <span>
                                                {formatPercentage(progress)}% complete
                                            </span>

                                        </div>


                                        <div className="analytics-workspace-progress">

                                            <span
                                                style={{
                                                    width: `${progress}%`
                                                }}
                                            ></span>

                                        </div>


                                        <div className="analytics-workspace-meta">

                                            <span>
                                                {formatNumber(workspace.totalProjects)} projects
                                            </span>

                                            <span>
                                                {formatNumber(workspace.totalTasks)} tasks
                                            </span>

                                            <span>
                                                {formatNumber(workspace.completedTasks)} completed
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            );

                        })}

                    </div>

                )}

            </section>


            {/* FOOTER */}

            <footer className="analytics-footer">

                <div className="analytics-footer-icon">
                    <TrendingUp size={18} />
                </div>

                <div>

                    <strong>Keep making progress.</strong>

                    <p>
                        Small consistent steps lead to meaningful results.
                    </p>

                </div>

                <div className="analytics-footer-completion">

                    <span>
                        {formatNumber(completedTasks)} / {formatNumber(totalTasks)}
                    </span>

                    <small>Tasks completed</small>

                </div>

            </footer>

        </div>

    );

}

export default Analytics;
