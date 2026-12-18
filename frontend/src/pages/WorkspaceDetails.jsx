import React, { useEffect, useState } from "react";
import "./WorkspaceDetails.css";
import {
    useParams,
    useNavigate,
    NavLink,
    Outlet
} from "react-router-dom";

import {
    ArrowLeft,
    FolderKanban,
    LayoutDashboard,
    ClipboardList,
    CalendarDays,
    ChartNoAxesCombined,
    FileText,
    Settings,
    LoaderCircle
} from "lucide-react";

import { apiRequest } from "../api/api";

function WorkspaceDetails() {

    const { workspaceId } = useParams();
    const navigate = useNavigate();

    const [workspace, setWorkspace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchWorkspace();
    }, [workspaceId]);

    const fetchWorkspace = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                `/api/workspaces/${workspaceId}`
            );

            setWorkspace(data);

        } catch (error) {
            setError(error.message || "Failed to load workspace.");
        } finally {
            setLoading(false);
        }
    };

    const navigation = [
        {
            label: "Overview",
            path: `/dashboard/workspaces/${workspaceId}`,
            icon: LayoutDashboard,
            end: true
        },
        {
            label: "Projects",
            path: `/dashboard/workspaces/${workspaceId}/projects`,
            icon: FolderKanban
        },
        {
            label: "Tasks",
            path: `/dashboard/workspaces/${workspaceId}/tasks`,
            icon: ClipboardList
        },
        {
            label: "Daily Logs",
            path: `/dashboard/workspaces/${workspaceId}/daily-logs`,
            icon: FileText
        },
        {
            label: "Calendar",
            path: `/dashboard/workspaces/${workspaceId}/calendar`,
            icon: CalendarDays
        },
        {
            label: "Analytics",
            path: `/dashboard/workspaces/${workspaceId}/analytics`,
            icon: ChartNoAxesCombined
        },
        {
            label: "Reports",
            path: `/dashboard/workspaces/${workspaceId}/reports`,
            icon: FileText
        },
        {
            label: "Settings",
            path: `/dashboard/workspaces/${workspaceId}/settings`,
            icon: Settings
        }
    ];

    if (loading) {
        return (
            <div className="workspace-details-loading">
                <LoaderCircle className="spinner" />
                <p>Loading workspace...</p>
            </div>
        );
    }

    if (error || !workspace) {
        return (
            <div className="workspace-details-error">
                <p>{error || "Workspace not found."}</p>

                <button
                    onClick={() => navigate("/dashboard/workspaces")}
                >
                    Back to Workspaces
                </button>
            </div>
        );
    }

    return (
        <div className="workspace-details-page">

            <button
                className="workspace-back-button"
                onClick={() => navigate("/dashboard/workspaces")}
            >
                <ArrowLeft size={17} />
                Back to Workspaces
            </button>

            <header className="workspace-details-header">

                <div className="workspace-header-info">

                    <span className="workspace-type-badge">
                        {workspace.workspaceType}
                    </span>

                    <h1>{workspace.workspaceName}</h1>

                    <p>
                        {workspace.description ||
                            "Your workspace for organizing projects and tracking progress."}
                    </p>

                </div>

                <div className="workspace-header-actions">

                    <button
                        className="workspace-settings-button"
                        onClick={() =>
                            navigate(
                                `/dashboard/workspaces/${workspaceId}/settings`
                            )
                        }
                    >
                        <Settings size={17} />
                        Workspace Settings
                    </button>

                </div>

            </header>

            <nav className="workspace-section-navigation">

                {navigation.map(({ label, path, icon: Icon, end }) => (

                    <NavLink
                        key={label}
                        to={path}
                        end={end}
                        className={({ isActive }) =>
                            `workspace-section-link ${
                                isActive ? "active" : ""
                            }`
                        }
                    >
                        <Icon size={17} />
                        <span>{label}</span>
                    </NavLink>

                ))}

            </nav>

            <section className="workspace-section-content">
                <Outlet context={{ workspace, refreshWorkspace: fetchWorkspace }} />
            </section>

        </div>
    );
}

export default WorkspaceDetails;