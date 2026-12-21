import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Activity,
    AlertCircle,
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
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
        label: "Low",
        className: "low"
    },
    MEDIUM: {
        label: "Medium",
        className: "medium"
    },
    HIGH: {
        label: "High",
        className: "high"
    },
    URGENT: {
        label: "Urgent",
        className: "urgent"
    }
};


function formatDate(dateString) {

    if (!dateString) return "No due date";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


function formatDay(dateString) {

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
            weekday: "short"
        }
    );
}


function formatNumber(number) {

    return Number(number || 0).toLocaleString("en-IN");
}


function getInitials(name) {

    return (name || "Workspace")
        .split(" ")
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

    const totalTasks = overview.totalTasks || 0;

    const completedTasks = overview.completedTasks || 0;

    const completionPercentage =
        overview.completionPercentage || 0;


    const taskStatus = useMemo(() => {

        return analytics?.taskStatusBreakdown || [];

    }, [analytics]);


    const priorityData = useMemo(() => {

        return analytics?.priorityBreakdown || [];

    }, [analytics]);


    const productivityData = useMemo(() => {

        return analytics?.productivityTrend || [];

    }, [analytics]);


    const projectData = useMemo(() => {

        return analytics?.projectProgress || [];

    }, [analytics]);


    const workspaceData = useMemo(() => {

        return analytics?.workspaceInsights || [];

    }, [analytics]);


    const deadlines = analytics?.deadlines || {};


    const maxProductivity = Math.max(
        1,
        ...productivityData.map(item => item.tasksCreated || 0)
    );


    const totalCreatedThisWeek = productivityData.reduce(
        (total, item) => total + (item.tasksCreated || 0),
        0
    );


    const completedStatusCount = taskStatus.find(
        item => item.status === "COMPLETED"
    )?.count || 0;


    const activeTasks = taskStatus
        .filter(item => ["TODO", "IN_PROGRESS"].includes(item.status))
        .reduce((total, item) => total + item.count, 0);


    const getStatusIcon = (status) => {

        switch (status) {

            case "COMPLETED":
                return <CheckCircle2 size={17} />;

            case "IN_PROGRESS":
                return <Activity size={17} />;

            case "BLOCKED":
                return <AlertCircle size={17} />;

            default:
                return <CircleDashed size={17} />;
        }
    };


    if (loading && !analytics) {

        return (
            <div className="analytics-loading">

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
                    className="analytics-retry-button"
                    onClick={fetchAnalytics}
                >
                    <RefreshCw size={16} />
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
                    className="analytics-refresh-button"
                    onClick={fetchAnalytics}
                    disabled={loading}
                >

                    <RefreshCw
                        size={16}
                        className={loading ? "analytics-spinner" : ""}
                    />

                    {loading ? "Refreshing..." : "Refresh"}

                </button>

            </header>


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
                                    width: `${Math.min(completionPercentage, 100)}%`
                                }}
                            ></span>
                        </div>

                    </div>

                </div>

            </section>


            {/* PERFORMANCE */}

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


                    <div className="analytics-status-list">

                        {taskStatus.map(item => {

                            const config =
                                STATUS_CONFIG[item.status] || STATUS_CONFIG.TODO;

                            const percentage = totalTasks > 0
                                ? (item.count / totalTasks) * 100
                                : 0;

                            return (

                                <div
                                    className="analytics-status-item"
                                    key={item.status}
                                >

                                    <div className="analytics-status-info">

                                        <div className={`analytics-status-dot ${config.className}`}></div>

                                        <span>{config.label}</span>

                                        <strong>{item.count}</strong>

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


                    <div className="analytics-priority-list">

                        {priorityData.map(item => {

                            const config =
                                PRIORITY_CONFIG[item.priority] ||
                                PRIORITY_CONFIG.MEDIUM;

                            const percentage = totalTasks > 0
                                ? (item.count / totalTasks) * 100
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

                                        <strong>{item.count}</strong>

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


                    <div className="analytics-priority-note">

                        <Zap size={16} />

                        <span>
                            Keep an eye on urgent and high-priority tasks.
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

                            <strong>{totalCreatedThisWeek}</strong>

                            <span>Tasks created this week</span>

                        </div>

                        <div className="analytics-productivity-badge">
                            <CalendarDays size={14} />
                            7 days
                        </div>

                    </div>


                    <div className="analytics-chart">

                        {productivityData.map(item => {

                            const height = item.tasksCreated > 0
                                ? Math.max(
                                    (item.tasksCreated / maxProductivity) * 100,
                                    8
                                )
                                : 0;

                            return (

                                <div
                                    className="analytics-chart-column"
                                    key={item.date}
                                >

                                    <div className="analytics-chart-value">

                                        {item.tasksCreated > 0
                                            ? item.tasksCreated
                                            : ""
                                        }

                                    </div>

                                    <div className="analytics-chart-bar-area">

                                        <div
                                            className={`analytics-chart-bar ${item.tasksCreated > 0 ? "has-value" : ""}`}
                                            style={{
                                                height: `${height}%`
                                            }}
                                            title={`${item.tasksCreated} tasks created`}
                                        ></div>

                                    </div>

                                    <span className="analytics-chart-day">
                                        {formatDay(item.date)}
                                    </span>

                                </div>

                            );

                        })}

                    </div>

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

                            <b>{deadlines.overdueTasks || 0}</b>

                        </div>


                        <div className="analytics-deadline-item today">

                            <div className="analytics-deadline-icon">
                                <Clock3 size={19} />
                            </div>

                            <div>

                                <strong>Due today</strong>

                                <span>Needs your attention today</span>

                            </div>

                            <b>{deadlines.dueToday || 0}</b>

                        </div>


                        <div className="analytics-deadline-item upcoming">

                            <div className="analytics-deadline-icon">
                                <CalendarDays size={19} />
                            </div>

                            <div>

                                <strong>Upcoming</strong>

                                <span>Due within 7 days</span>

                            </div>

                            <b>{deadlines.upcomingTasks || 0}</b>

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

                        {projectData.map(project => (

                            <div
                                className="analytics-project-card"
                                key={project.projectId}
                            >

                                <div className="analytics-project-top">

                                    <div className="analytics-project-icon">
                                        <FolderKanban size={18} />
                                    </div>

                                    <span className={`analytics-project-status ${project.status?.toLowerCase().replace("_", "-")}`}>
                                        {project.status?.replaceAll("_", " ")}
                                    </span>

                                </div>


                                <h3>{project.projectName}</h3>

                                <span className="analytics-project-workspace">
                                    {project.workspaceName}
                                </span>


                                <div className="analytics-project-progress-info">

                                    <span>Progress</span>

                                    <strong>
                                        {Number(project.progressPercentage || 0).toFixed(0)}%
                                    </strong>

                                </div>


                                <div className="analytics-project-progress-track">

                                    <span
                                        style={{
                                            width: `${Math.min(project.progressPercentage || 0, 100)}%`
                                        }}
                                    ></span>

                                </div>


                                <div className="analytics-project-footer">

                                    <span>
                                        <CheckCircle2 size={14} />
                                        {project.completedTasks} completed
                                    </span>

                                    <span>
                                        {project.totalTasks} tasks
                                    </span>

                                </div>


                                {project.dueDate && (

                                    <div className="analytics-project-due">

                                        <CalendarDays size={13} />

                                        Due {formatDate(project.dueDate)}

                                    </div>

                                )}

                            </div>

                        ))}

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

                        {workspaceData.map(workspace => (

                            <div
                                className="analytics-workspace-item"
                                key={workspace.workspaceId}
                            >

                                <div className="analytics-workspace-avatar">
                                    {getInitials(workspace.workspaceName)}
                                </div>


                                <div className="analytics-workspace-details">

                                    <div className="analytics-workspace-name-row">

                                        <strong>{workspace.workspaceName}</strong>

                                        <span>
                                            {workspace.progressPercentage?.toFixed(0) || 0}% complete
                                        </span>

                                    </div>


                                    <div className="analytics-workspace-progress">

                                        <span
                                            style={{
                                                width: `${Math.min(workspace.progressPercentage || 0, 100)}%`
                                            }}
                                        ></span>

                                    </div>


                                    <div className="analytics-workspace-meta">

                                        <span>
                                            {workspace.totalProjects} projects
                                        </span>

                                        <span>
                                            {workspace.totalTasks} tasks
                                        </span>

                                        <span>
                                            {workspace.completedTasks} completed
                                        </span>

                                    </div>

                                </div>

                            </div>

                        ))}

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

                    <span>{completedTasks} / {totalTasks}</span>

                    <small>Tasks completed</small>

                </div>

            </footer>

        </div>

    );

}

export default Analytics;