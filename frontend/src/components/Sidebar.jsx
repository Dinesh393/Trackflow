import React from "react";

import { NavLink } from "react-router-dom";
import { ListTodo } from "lucide-react";
import {
    Layers3,
    LayoutDashboard,
    BriefcaseBusiness,
    FolderKanban,
    ClipboardList,
    CalendarDays,
    ChartNoAxesCombined,
    FileText,
    Settings,
    LogOut,
    Mail,
    X
} from "lucide-react";

import "./Sidebar.css";

const navigation = [
    {
        label: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard
    },
    {
        label: "Workspaces",
        path: "/dashboard/workspaces",
        icon: BriefcaseBusiness
    },
    {
        label: "Projects & Tasks",
        path: "/dashboard/projects",
        icon: FolderKanban
    },
	{
	    label: "All Tasks",
	    path: "/dashboard/tasks",
	    icon: ListTodo,
	},
    {
        label: "Daily Logs",
        path: "/dashboard/daily-logs",
        icon: ClipboardList
    },
    {
        label: "Calendar",
        path: "/dashboard/calendar",
        icon: CalendarDays
    },
    {
        label: "Analytics",
        path: "/dashboard/analytics",
        icon: ChartNoAxesCombined
    },
    {
        label: "Reports",
        path: "/dashboard/reports",
        icon: FileText
    }
];

function Sidebar({
    user,
    logout,
    sidebarOpen,
    closeSidebar
}) {
    const fullName = [
        user?.firstName,
        user?.lastName
    ]
        .filter(Boolean)
        .join(" ") || "TrackFlow User";

    const initials = [
        user?.firstName?.[0],
        user?.lastName?.[0]
    ]
        .filter(Boolean)
        .join("")
        .toUpperCase() || "U";

    const handleNavigation = () => {
        closeSidebar?.();
    };

    return (
        <aside
            className={`dashboard-sidebar ${
                sidebarOpen ? "sidebar-open" : ""
            }`}
        >

            <div className="dashboard-brand">
                <div className="dashboard-brand-mark"><Layers3 size={21} strokeWidth={2.5} /></div>
                <span className="tf-wordmark">track<span>flow</span></span>

                <button
                    type="button"
                    className="sidebar-mobile-close"
                    onClick={closeSidebar}
                    aria-label="Close navigation"
                >
                    <X size={21} />
                </button>
            </div>

            <div className="sidebar-section-label">
                WORKSPACE
            </div>

            <nav className="dashboard-navigation">

                {navigation.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/dashboard"}
                        onClick={handleNavigation}
                        className={({ isActive }) =>
                            `dashboard-nav-item ${
                                isActive ? "active" : ""
                            }`
                        }
                    >
                        <Icon size={19} strokeWidth={1.8} />
                        <span>{label}</span>
                    </NavLink>
                ))}

            </nav>

            <div className="sidebar-bottom">

                <NavLink
                    to="/dashboard/contact"
                    onClick={handleNavigation}
                    className={({ isActive }) =>
                        `dashboard-nav-item sidebar-contact ${
                            isActive ? "active" : ""
                        }`
                    }
                >
                    <Mail size={19} strokeWidth={1.8} />
                    <span>Contact Us</span>
                </NavLink>

                <NavLink
                    to="/dashboard/settings"
                    onClick={handleNavigation}
                    className={({ isActive }) =>
                        `dashboard-nav-item ${
                            isActive ? "active" : ""
                        }`
                    }
                >
                    <Settings size={19} strokeWidth={1.8} />
                    <span>Settings</span>
                </NavLink>

                <div className="sidebar-user">

                    <div className="user-avatar">
                        {initials}
                    </div>

                    <div className="sidebar-user-info">
                        <strong>{fullName}</strong>
                        <span>
                            {user?.jobTitle || "TrackFlow Member"}
                        </span>
                    </div>

                    <button
                        type="button"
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