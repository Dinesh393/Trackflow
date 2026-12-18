
import React, { useState } from "react";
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
    Bell,
    ChevronRight,
    CheckCircle2,
    CircleDashed,
    UserRound,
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

const stats = [
    {
        label: "Active Workspaces",
        value: "0",
        note: "Your workspaces will appear here",
        icon: BriefcaseBusiness,
    },
    {
        label: "Active Projects",
        value: "0",
        note: "Projects you're currently working on",
        icon: FolderKanban,
    },
    {
        label: "Tasks Completed",
        value: "0",
        note: "Your completed tasks",
        icon: CheckCircle2,
    },
    {
        label: "Hours Logged",
        value: "0h",
        note: "Your recorded working hours",
        icon: Clock3,
    },
];

function Dashboard({ user, logout, showToast }) {
    const [activePage, setActivePage] = useState("Overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const firstName = user?.firstName || "there";
    const fullName = [user?.firstName, user?.lastName]
        .filter(Boolean)
        .join(" ") || "TrackFlow User";

    const initials = [user?.firstName?.[0], user?.lastName?.[0]]
        .filter(Boolean)
        .join("")
        .toUpperCase() || "U";

    const handleNavigation = (label) => {
        setActivePage(label);
        setSidebarOpen(false);

        if (label !== "Overview") {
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
                            className={`dashboard-nav-item ${activePage === label ? "active" : ""
                                }`}
                            onClick={() => handleNavigation(label)}
                        >
                            <Icon size={19} strokeWidth={1.8} />
                            <span>{label}</span>
                            {activePage === label && <span className="nav-active-dot" />}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-section-label">PREFERENCES</div>

                    <button
                        className={`dashboard-nav-item ${activePage === "Settings" ? "active" : ""
                            }`}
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
                                Here's what's happening with your work. Let's make today count.
                            </p>
                        </div>

                        <button
                            className="dashboard-primary-button"
                            onClick={() =>
                                showToast?.("Workspace creation will be available soon.")
                            }
                        >
                            <Plus size={18} />
                            Create workspace
                        </button>
                    </section>

                    <section className="dashboard-stats">
                        {stats.map(({ label, value, note, icon: Icon }) => (
                            <article className="dashboard-stat-card" key={label}>
                                <div className="stat-card-top">
                                    <div className="stat-icon">
                                        <Icon size={20} strokeWidth={1.8} />
                                    </div>
                                    <ArrowUpRight size={17} className="stat-arrow" />
                                </div>

                                <div className="stat-value">{value}</div>
                                <div className="stat-label">{label}</div>
                                <p className="stat-note">{note}</p>
                            </article>
                        ))}
                    </section>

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
                                    Your projects will appear here once you create your first
                                    workspace and add a project.
                                </p>
                                <button
                                    className="dashboard-secondary-button"
                                    onClick={() =>
                                        showToast?.("Workspace creation will be available soon.")
                                    }
                                >
                                    <Plus size={16} />
                                    Get started
                                </button>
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
                                    Your daily work, completed tasks and updates will show up
                                    here.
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
                                    Keep track of what you work on every day. Your daily logs
                                    will help you build a clear picture of your progress.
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
                                    Your deadlines, meetings and upcoming tasks will be
                                    organized in one place.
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
                        <span>Make your work visible. Make your progress count.</span>
                    </footer>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;