import React, { useState, useEffect } from "react";
import { apiRequest } from "../api/api"; // Adjust path if your API helper is elsewhere
import "./dashboard.css";

import {
    LayoutDashboard,
    BriefcaseBusiness,
    FolderKanban,
    ClipboardList,
    CalendarDays,
    Clock3,
    ChartNoAxesCombined,
    FileText,
    Settings,
    LogOut,
    Menu,
    X,
    ArrowUpRight,
    Plus,
    CheckCircle2,
    CircleDashed,
} from "lucide-react";

const navigation = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Workspaces", icon: BriefcaseBusiness },
    { label: "Projects & Tasks", icon: FolderKanban },
    { label: "Daily Logs", icon: ClipboardList },
    { label: "Calendar", icon: CalendarDays },
    { label: "Analytics", icon: ChartNoAxesCombined },
    { label: "Reports", icon: FileText },
];

function Dashboard({ user, logout, showToast }) {

    const [activePage, setActivePage] = useState("Overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Workspace states
    const [workspaces, setWorkspaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
    const [creating, setCreating] = useState(false);

    const [workspaceForm, setWorkspaceForm] = useState({
        workspaceName: "",
        description: "",
        workspaceType: "PERSONAL",
    });

    const [formError, setFormError] = useState("");

    const firstName = user?.firstName || "there";

    const fullName = [user?.firstName, user?.lastName]
        .filter(Boolean)
        .join(" ") || "TrackFlow User";

    const initials = [user?.firstName?.[0], user?.lastName?.[0]]
        .filter(Boolean)
        .join("")
        .toUpperCase() || "U";

    // Fetch workspaces
    const fetchWorkspaces = async () => {
        try {
            setLoading(true);

            const data = await apiRequest("/api/workspaces");

            setWorkspaces(Array.isArray(data) ? data : []);

        } catch (error) {
            showToast?.(error.message || "Unable to load workspaces.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkspaces();
    }, []);

    // Handle workspace form
    const handleWorkspaceChange = (e) => {
        const { name, value } = e.target;

        setWorkspaceForm(previous => ({
            ...previous,
            [name]: value,
        }));
    };

    // Create workspace
    const handleCreateWorkspace = async (e) => {
        e.preventDefault();

        if (!workspaceForm.workspaceName.trim()) {
            setFormError("Workspace name is required.");
            return;
        }

        try {
            setCreating(true);
            setFormError("");

            const response = await apiRequest("/api/workspaces", {
                method: "POST",
                body: JSON.stringify({
                    workspaceName: workspaceForm.workspaceName.trim(),
                    description: workspaceForm.description.trim(),
                    workspaceType: workspaceForm.workspaceType,
                }),
            });

            setWorkspaces(previous => [...previous, response]);

            setWorkspaceForm({
                workspaceName: "",
                description: "",
                workspaceType: "PERSONAL",
            });

            setWorkspaceModalOpen(false);

            showToast?.("Workspace created successfully!");

        } catch (error) {
            setFormError(error.message || "Unable to create workspace.");
        } finally {
            setCreating(false);
        }
    };

    const openWorkspaceModal = () => {
        setFormError("");
        setWorkspaceModalOpen(true);
    };

    const handleNavigation = (label) => {
        setActivePage(label);
        setSidebarOpen(false);

        if (label === "Workspaces") {
            fetchWorkspaces();
        } else if (label !== "Overview") {
            showToast?.(`${label} section is coming next.`);
        }
    };

    return (
        <div className="dashboard-layout">

            {sidebarOpen && (
                <button
                    className="dashboard-overlay"
                    aria-label="Close navigation"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="dashboard-brand">
                    <div className="dashboard-brand-mark">T</div>
                    <span>TrackFlow</span>

                    <button
                        className="sidebar-close"
                        aria-label="Close sidebar"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-section-label">WORKSPACE</div>

                <nav className="dashboard-navigation">
                    {navigation.map(({ label, icon: Icon }) => (
                        <button
                            key={label}
                            className={`dashboard-nav-item ${activePage === label ? "active" : ""}`}
                            onClick={() => handleNavigation(label)}
                        >
                            <Icon size={19} strokeWidth={1.8} />
                            <span>{label}</span>

                            {activePage === label && (
                                <span className="nav-active-dot" />
                            )}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-section-label">PREFERENCES</div>

                    <button
                        className={`dashboard-nav-item ${activePage === "Settings" ? "active" : ""}`}
                        onClick={() => handleNavigation("Settings")}
                    >
                        <Settings size={19} strokeWidth={1.8} />
                        <span>Settings</span>
                    </button>

                    <div className="sidebar-user">

                        <div className="user-avatar">{initials}</div>

                        <div className="sidebar-user-info">
                            <strong>{fullName}</strong>
                            <span>{user?.jobTitle || "TrackFlow Member"}</span>
                        </div>

                        <button
                            className="logout-button"
                            onClick={logout}
                            title="Logout"
                            aria-label="Logout"
                        >
                            <LogOut size={18} />
                        </button>

                    </div>
                </div>
            </aside>

            <main className="dashboard-main">

                <div className="dashboard-content">

                    <div className="dashboard-mobile-nav">

                        <button
                            className="mobile-menu-button"
                            aria-label="Open navigation"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={22} />
                        </button>

                        <span>TrackFlow</span>
                    </div>

                    {/* Welcome section */}

                    <section className="dashboard-welcome">

                        <div>
                            <div className="dashboard-eyebrow">
                                <span className="welcome-dot" />
                                YOUR WORKSPACE
                            </div>

                            <h1>
                                Good to see you, <span>{firstName}.</span>
                            </h1>

                            <p>
                                Here's what's happening with your work.
                                Let's make today count.
                            </p>
                        </div>

                        <button
                            className="dashboard-primary-button"
                            onClick={openWorkspaceModal}
                        >
                            <Plus size={18} />
                            Create workspace
                        </button>

                    </section>

                    {/* Statistics */}

                    <section className="dashboard-stats">

                        <article className="dashboard-stat-card">
                            <div className="stat-card-top">
                                <div className="stat-icon">
                                    <BriefcaseBusiness size={20} />
                                </div>
                                <ArrowUpRight size={17} className="stat-arrow" />
                            </div>

                            <div className="stat-value">
                                {loading ? "..." : workspaces.length}
                            </div>

                            <div className="stat-label">Active Workspaces</div>

                            <p className="stat-note">
                                Your personal and team workspaces
                            </p>
                        </article>

                        <article className="dashboard-stat-card">
                            <div className="stat-card-top">
                                <div className="stat-icon">
                                    <FolderKanban size={20} />
                                </div>
                                <ArrowUpRight size={17} className="stat-arrow" />
                            </div>

                            <div className="stat-value">0</div>
                            <div className="stat-label">Active Projects</div>

                            <p className="stat-note">
                                Projects you're currently working on
                            </p>
                        </article>

                        <article className="dashboard-stat-card">
                            <div className="stat-card-top">
                                <div className="stat-icon">
                                    <CheckCircle2 size={20} />
                                </div>
                                <ArrowUpRight size={17} className="stat-arrow" />
                            </div>

                            <div className="stat-value">0</div>
                            <div className="stat-label">Tasks Completed</div>

                            <p className="stat-note">
                                Your completed tasks
                            </p>
                        </article>

                        <article className="dashboard-stat-card">
                            <div className="stat-card-top">
                                <div className="stat-icon">
                                    <Clock3 size={20} />
                                </div>
                                <ArrowUpRight size={17} className="stat-arrow" />
                            </div>

                            <div className="stat-value">0h</div>
                            <div className="stat-label">Hours Logged</div>

                            <p className="stat-note">
                                Your recorded working hours
                            </p>
                        </article>

                    </section>

                    {/* Workspace list */}

                    <section className="dashboard-panel workspace-list-panel">

                        <div className="panel-heading">

                            <div>
                                <span className="panel-eyebrow">YOUR ORGANIZATION</span>
                                <h2>Your workspaces</h2>
                            </div>

                            <button
                                className="panel-link"
                                onClick={fetchWorkspaces}
                            >
                                Refresh <ArrowUpRight size={16} />
                            </button>

                        </div>

                        {loading ? (

                            <div className="workspace-loading">
                                Loading your workspaces...
                            </div>

                        ) : workspaces.length === 0 ? (

                            <div className="dashboard-empty-state">
                                <div className="empty-state-icon">
                                    <BriefcaseBusiness size={25} />
                                </div>

                                <h3>No workspaces yet</h3>

                                <p>
                                    Create your first workspace to organize
                                    your projects, tasks and daily activities.
                                </p>

                                <button
                                    className="dashboard-secondary-button"
                                    onClick={openWorkspaceModal}
                                >
                                    <Plus size={16} />
                                    Create your first workspace
                                </button>
                            </div>

                        ) : (

                            <div className="workspace-list">

                                {workspaces.map(workspace => (

                                    <article
                                        className="workspace-card"
                                        key={workspace.workspaceId}
                                    >

                                        <div className="workspace-card-icon">
                                            <BriefcaseBusiness size={21} />
                                        </div>

                                        <div className="workspace-card-info">

                                            <h3>{workspace.workspaceName}</h3>

                                            <p>
                                                {workspace.description || "No description provided"}
                                            </p>

                                            <span className="workspace-type">
                                                {workspace.workspaceType}
                                            </span>

                                        </div>

                                        <ArrowUpRight
                                            size={18}
                                            className="workspace-card-arrow"
                                        />

                                    </article>

                                ))}

                            </div>

                        )}

                    </section>

                    {/* Existing dashboard panels */}

                    <section className="dashboard-section-grid">

                        <article className="dashboard-panel projects-panel">

                            <div className="panel-heading">
                                <div>
                                    <span className="panel-eyebrow">YOUR WORK</span>
                                    <h2>Projects overview</h2>
                                </div>

                                <button
                                    className="panel-link"
                                    onClick={() => handleNavigation("Projects & Tasks")}
                                >
                                    View all <ArrowUpRight size={16} />
                                </button>
                            </div>

                            <div className="dashboard-empty-state">

                                <div className="empty-state-icon">
                                    <FolderKanban size={25} />
                                </div>

                                <h3>No projects yet</h3>

                                <p>
                                    Your projects will appear here once you
                                    create your first project.
                                </p>

                            </div>

                        </article>

                        <article className="dashboard-panel activity-panel">

                            <div className="panel-heading">
                                <div>
                                    <span className="panel-eyebrow">YOUR PROGRESS</span>
                                    <h2>Recent activity</h2>
                                </div>

                                <CircleDashed size={19} className="panel-muted-icon" />
                            </div>

                            <div className="dashboard-empty-state compact-empty">

                                <div className="empty-state-icon">
                                    <Clock3 size={24} />
                                </div>

                                <h3>Nothing to show yet</h3>

                                <p>
                                    Your daily work, completed tasks and updates
                                    will show up here.
                                </p>

                            </div>

                        </article>

                    </section>

                    <section className="dashboard-bottom-grid">

                        <article className="dashboard-panel daily-panel">

                            <div className="panel-heading">
                                <div>
                                    <span className="panel-eyebrow">STAY CONSISTENT</span>
                                    <h2>Daily work log</h2>
                                </div>

                                <ClipboardList size={20} className="panel-muted-icon" />
                            </div>

                            <div className="bottom-empty-content">
                                <p>
                                    Keep track of what you work on every day.
                                    Your daily logs will help you build a clear
                                    picture of your progress.
                                </p>

                                <button
                                    className="panel-link"
                                    onClick={() => handleNavigation("Daily Logs")}
                                >
                                    Explore daily logs <ArrowUpRight size={16} />
                                </button>
                            </div>

                        </article>

                        <article className="dashboard-panel calendar-panel">

                            <div className="panel-heading">
                                <div>
                                    <span className="panel-eyebrow">PLAN AHEAD</span>
                                    <h2>Calendar</h2>
                                </div>

                                <CalendarDays size={20} className="panel-muted-icon" />
                            </div>

                            <div className="bottom-empty-content">
                                <p>
                                    Your deadlines, meetings and upcoming tasks
                                    will be organized in one place.
                                </p>

                                <button
                                    className="panel-link"
                                    onClick={() => handleNavigation("Calendar")}
                                >
                                    Open calendar <ArrowUpRight size={16} />
                                </button>
                            </div>

                        </article>

                    </section>

                    <footer className="dashboard-footer">
                        <span>TrackFlow</span>
                        <span>
                            Make your work visible. Make your progress count.
                        </span>
                    </footer>

                </div>

            </main>

            {/* Create Workspace Modal */}

            {workspaceModalOpen && (

                <div
                    className="workspace-modal-backdrop"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget && !creating) {
                            setWorkspaceModalOpen(false);
                        }
                    }}
                >

                    <div
                        className="workspace-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="workspace-modal-title"
                    >

                        <div className="workspace-modal-heading">

                            <div>
                                <span className="panel-eyebrow">
                                    GET ORGANIZED
                                </span>

                                <h2 id="workspace-modal-title">
                                    Create workspace
                                </h2>

                                <p>
                                    Give your work a dedicated space.
                                </p>
                            </div>

                            <button
                                className="workspace-modal-close"
                                aria-label="Close modal"
                                disabled={creating}
                                onClick={() => setWorkspaceModalOpen(false)}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleCreateWorkspace}>

                            <label className="workspace-form-field">
                                Workspace name

                                <input
                                    type="text"
                                    name="workspaceName"
                                    placeholder="e.g. Personal Workspace"
                                    value={workspaceForm.workspaceName}
                                    onChange={handleWorkspaceChange}
                                    maxLength={255}
                                    required
                                />
                            </label>

                            <label className="workspace-form-field">
                                Description

                                <textarea
                                    name="description"
                                    placeholder="What will you organize here?"
                                    value={workspaceForm.description}
                                    onChange={handleWorkspaceChange}
                                    maxLength={255}
                                    rows={3}
                                />
                            </label>

                            <label className="workspace-form-field">
                                Workspace type

                                <select
                                    name="workspaceType"
                                    value={workspaceForm.workspaceType}
                                    onChange={handleWorkspaceChange}
                                >
                                    <option value="PERSONAL">Personal</option>
                                    <option value="TEAM">Team</option>
                                </select>
                            </label>

                            {formError && (
                                <p className="workspace-form-error" role="alert">
                                    {formError}
                                </p>
                            )}

                            <div className="workspace-modal-actions">

                                <button
                                    type="button"
                                    className="workspace-cancel-button"
                                    disabled={creating}
                                    onClick={() => setWorkspaceModalOpen(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="dashboard-primary-button"
                                    disabled={creating}
                                >
                                    <Plus size={17} />
                                    {creating ? "Creating..." : "Create workspace"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Dashboard;