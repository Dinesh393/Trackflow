import React, { useEffect, useState } from "react";

import {
    useOutletContext,
    useParams,
    Link
} from "react-router-dom";

import {
    FolderKanban,
    CircleCheck,
    Clock3,
    ArrowRight,
    LoaderCircle,
    CalendarDays,
    Layers3
} from "lucide-react";

import { apiRequest } from "../api/api";


function WorkspaceOverview() {

    const { workspace } = useOutletContext();
    const { workspaceId } = useParams();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let isMounted = true;

        const fetchProjects = async () => {

            try {

                setLoading(true);
                setError("");

                const data = await apiRequest(
                    `/api/workspaces/${workspaceId}/projects`
                );

                if (isMounted) {
                    setProjects(Array.isArray(data) ? data : []);
                }

            } catch (error) {

                if (isMounted) {
                    setError(
                        error.message || "Failed to load projects."
                    );
                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchProjects();

        return () => {
            isMounted = false;
        };

    }, [workspaceId]);


    const totalProjects = projects.length;

    const activeProjects = projects.filter(
        project => project.status === "IN_PROGRESS"
    ).length;

    const completedProjects = projects.filter(
        project => project.status === "COMPLETED"
    ).length;


    const recentProjects = [...projects]
        .sort((a, b) => {
            return new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0);
        })
        .slice(0, 4);


    const formatDate = (date) => {

        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    };


    const formatStatus = (status) => {

        if (!status) return "Unknown";

        return status
            .toLowerCase()
            .replaceAll("_", " ")
            .replace(/\b\w/g, char => char.toUpperCase());

    };


    return (

        <div className="workspace-overview">

            {/* Heading */}

            <div className="workspace-overview-heading">

                <div>
                    <span className="workspace-eyebrow">
                        WORKSPACE OVERVIEW
                    </span>

                    <h2>
                        Welcome to {workspace.workspaceName}
                    </h2>

                    <p>
                        Here's what's happening in your workspace.
                    </p>
                </div>

            </div>


            {/* Statistics */}

            <div className="workspace-stats-grid">

                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon">
                        <FolderKanban size={21} />
                    </div>

                    <div>
                        <span>Total Projects</span>

                        <h3>
                            {loading ? "—" : totalProjects}
                        </h3>
                    </div>

                </div>


                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon">
                        <Clock3 size={21} />
                    </div>

                    <div>
                        <span>Active Projects</span>

                        <h3>
                            {loading ? "—" : activeProjects}
                        </h3>
                    </div>

                </div>


                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon">
                        <CircleCheck size={21} />
                    </div>

                    <div>
                        <span>Completed Projects</span>

                        <h3>
                            {loading ? "—" : completedProjects}
                        </h3>
                    </div>

                </div>

            </div>


            {/* Overview Panels */}

            <div className="workspace-overview-panels">

                {/* Recent Projects */}

                <section className="workspace-panel workspace-projects-panel">

                    <div className="workspace-panel-header">

                        <div>
                            <span className="workspace-panel-eyebrow">
                                YOUR WORK
                            </span>

                            <h3>Recent Projects</h3>

                            <p>
                                A quick look at your latest projects.
                            </p>
                        </div>

                        <Link
                            to={`/dashboard/workspaces/${workspaceId}/projects`}
                            className="workspace-panel-link"
                        >
                            View all
                            <ArrowRight size={16} />
                        </Link>

                    </div>


                    {loading ? (

                        <div className="workspace-panel-state">
                            <LoaderCircle className="spinner" size={25} />
                            <p>Loading projects...</p>
                        </div>

                    ) : error ? (

                        <div className="workspace-panel-state workspace-panel-error">
                            <p>{error}</p>
                        </div>

                    ) : recentProjects.length === 0 ? (

                        <div className="workspace-panel-empty">

                            <div className="workspace-empty-icon">
                                <FolderKanban size={27} />
                            </div>

                            <h4>No projects yet</h4>

                            <p>
                                Your workspace doesn't have any projects.
                                Create your first project to get started.
                            </p>

                            <Link
                                to={`/dashboard/workspaces/${workspaceId}/projects`}
                            >
                                Go to Projects
                                <ArrowRight size={15} />
                            </Link>

                        </div>

                    ) : (

						<div className="workspace-project-list">
						    {recentProjects.map(project => (
						        <Link
						            to={`/dashboard/workspaces/${workspaceId}/projects/${project.projectId}`}
						            className="workspace-project-row workspace-project-row-link"
						            key={project.projectId}
						            aria-label={`View project ${project.projectName}`}
						        >
						            <div className="workspace-project-main">
						                <div className="workspace-project-icon">
						                    <Layers3 size={19} />
						                </div>

						                <div className="workspace-project-details">
						                    <h4>{project.projectName}</h4>

						                    <p>
						                        {project.description ||
						                            "No description provided"}
						                    </p>

						                    <div className="workspace-project-date">
						                        <CalendarDays size={14} />
						                        <span>
						                            Due {formatDate(project.dueDate)}
						                        </span>
						                    </div>
						                </div>
						            </div>

						            <span
						                className={`workspace-project-status ${project.status?.toLowerCase() || ""}`}
						            >
						                {formatStatus(project.status)}
						            </span>
						        </Link>
						    ))}
						</div>

                                 

                    )}

                </section>


                {/* Workspace Information */}

                <section className="workspace-panel workspace-info-panel">

                    <div className="workspace-panel-header">

                        <div>
                            <span className="workspace-panel-eyebrow">
                                WORKSPACE DETAILS
                            </span>

                            <h3>Workspace Information</h3>

                            <p>
                                Essential information about this workspace.
                            </p>
                        </div>

                    </div>


                    <div className="workspace-info-content">

                        <div className="workspace-info-item">

                            <span className="workspace-info-label">
                                Workspace Name
                            </span>

                            <strong>
                                {workspace.workspaceName}
                            </strong>

                        </div>


                        <div className="workspace-info-item">

                            <span className="workspace-info-label">
                                Workspace Type
                            </span>

                            <strong className="workspace-info-type">
                                {workspace.workspaceType}
                            </strong>

                        </div>


                        <div className="workspace-info-item">

                            <span className="workspace-info-label">
                                Description
                            </span>

                            <strong className="workspace-info-description">
                                {workspace.description || "No description added"}
                            </strong>

                        </div>


                        <div className="workspace-info-item">

                            <span className="workspace-info-label">
                                Created On
                            </span>

                            <strong>
                                {formatDate(workspace.createdAt)}
                            </strong>

                        </div>

                    </div>

                </section>

            </div>

        </div>

    );

}

export default WorkspaceOverview;