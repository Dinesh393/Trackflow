import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    BriefcaseBusiness,
    FolderKanban,
    ClipboardList,
    CalendarDays,
    ChartNoAxesCombined,
    FileText,
    Settings,
    LogOut,
    X
} from "lucide-react";

const navigation = [
    { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { label: "Workspaces", path: "/dashboard/workspaces", icon: BriefcaseBusiness },
    { label: "Projects & Tasks", path: "/dashboard/projects", icon: FolderKanban },
    { label: "Daily Logs", path: "/dashboard/daily-logs", icon: ClipboardList },
    { label: "Calendar", path: "/dashboard/calendar", icon: CalendarDays },
    { label: "Analytics", path: "/dashboard/analytics", icon: ChartNoAxesCombined },
    { label: "Reports", path: "/dashboard/reports", icon: FileText }
];

function Sidebar({ user, logout }) {
    const fullName = [user?.firstName, user?.lastName]
        .filter(Boolean)
        .join(" ") || "TrackFlow User";

    const initials = [user?.firstName?.[0], user?.lastName?.[0]]
        .filter(Boolean)
        .join("")
        .toUpperCase() || "U";

    return (
        <aside className="dashboard-sidebar">

            <div className="dashboard-brand">
                <div className="dashboard-brand-mark">T</div>
                <span>TrackFlow</span>
            </div>

            <div className="sidebar-section-label">WORKSPACE</div>

            <nav className="dashboard-navigation">
                {navigation.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/dashboard"}
                        className={({ isActive }) =>
                            `dashboard-nav-item ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={19} strokeWidth={1.8} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-section-label">PREFERENCES</div>

                <NavLink
                    to="/dashboard/settings"
                    className={({ isActive }) =>
                        `dashboard-nav-item ${isActive ? "active" : ""}`
                    }
                >
                    <Settings size={19} strokeWidth={1.8} />
                    <span>Settings</span>
                </NavLink>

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
    );
}

export default Sidebar;