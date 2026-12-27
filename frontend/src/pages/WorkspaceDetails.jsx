import React, { useEffect, useState } from "react";
import "./WorkspaceDetails.css";
import {
    useParams,
    useNavigate,
    NavLink,
    Outlet,
    Navigate,
    useLocation
} from "react-router-dom";

import {
    ArrowLeft,
    FolderKanban,
    LayoutDashboard,
    ClipboardList,
    CalendarDays,
    ChartNoAxesCombined,
    FileText,
    LoaderCircle
} from "lucide-react";

import { apiRequest } from "../api/api";
import DailyOpsOverview from "../components/DailyOpsOverview";

function WorkspaceDetails() {

    const { workspaceId } = useParams();
    const navigate = useNavigate();
    const { pathname } = useLocation();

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

    const base = `/dashboard/workspaces/${workspaceId}`;
    const daily = workspace?.mode === "DAILY_OPERATIONS";

    const navigation = daily ? [
        { label: "Dashboard", path: base, icon: LayoutDashboard, end: true },
        { label: "Daily Logs & Calendar", path: `${base}/daily-logs`, icon: CalendarDays },
        { label: "Monthly Report", path: `${base}/reports`, icon: FileText }
    ] : [
        { label: "Overview", path: base, icon: LayoutDashboard, end: true },
        { label: "Projects", path: `${base}/projects`, icon: FolderKanban },
        { label: "All Tasks", path: "/dashboard/tasks", icon: ClipboardList },
        { label: "Analytics", path: "/dashboard/analytics", icon: ChartNoAxesCombined }
    ];



    if (loading) {
        return (
            <div className="workspace-details-loading">
                <LoaderCircle className="spinner" />
                <p>Loading workspace...</p>
            </div>
        );
    }

    if (!error && workspace && String(workspace.workspaceId) !== workspaceId) {
        return null;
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

    const wrongSection = daily
        ? pathname.startsWith(`${base}/projects`)
        : pathname.startsWith(`${base}/daily-logs`) || pathname.startsWith(`${base}/reports`);

    if (wrongSection) return <Navigate to={base} replace />;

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
                            (workspace.mode === "DAILY_OPERATIONS"
                                ? "Your daily work records and monthly reports."
                                : "Your workspace for organizing projects and tracking progress.")}
                    </p>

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
                {daily && pathname.replace(/\/$/, "") === base
                    ? <DailyOpsOverview workspaceId={workspaceId} />
                    : <Outlet context={{ workspace, refreshWorkspace: fetchWorkspace }} />}
            </section>

        </div>
    );
}

export default WorkspaceDetails;