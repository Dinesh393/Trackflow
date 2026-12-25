import React, { useEffect, useState } from "react";

import "./ProjectDetails.css";

import {
    Link,
    useParams
} from "react-router-dom";

import ProjectTasks from "../components/ProjectTasks";

import {
    ArrowLeft,
    Clock3,
    FolderKanban,
    LoaderCircle,
    FileText
} from "lucide-react";

import { apiRequest } from "../api/api";


function ProjectDetails() {

    const { workspaceId, projectId } = useParams();

    const isWorkspaceProject = Boolean(workspaceId);

    const [project, setProject] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // API URL

    const projectUrl = isWorkspaceProject
        ? `/api/workspaces/${workspaceId}/projects/${projectId}`
        : `/api/projects/${projectId}`;


    // BACK NAVIGATION

    const backUrl = isWorkspaceProject
        ? `/dashboard/workspaces/${workspaceId}/projects`
        : "/dashboard/projects";


    // FETCH PROJECT

    useEffect(() => {

        let isMounted = true;

        const fetchProject = async () => {

            try {

                setLoading(true);
                setError("");

                const data = await apiRequest(projectUrl);

                if (isMounted) {
                    setProject(data);
                }

            } catch (error) {

                if (isMounted) {

                    setError(
                        error.message || "Failed to load project details."
                    );

                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchProject();

        return () => {
            isMounted = false;
        };

    }, [projectUrl]);


    // FORMAT DATE

    const formatDate = (date) => {

        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    };


    // FORMAT STATUS

    const formatStatus = (status) => {

        if (!status) return "Unknown";

        return status
            .toLowerCase()
            .replaceAll("_", " ")
            .replace(/\b\w/g, char => char.toUpperCase());

    };


    // STATUS DESCRIPTION

    const getStatusDescription = (status) => {

        switch (status) {

            case "NOT_STARTED":
                return "This project hasn't started yet. Work is yet to begin.";

            case "IN_PROGRESS":
                return "Work on this project is currently underway.";

            case "COMPLETED":
                return "All planned work for this project has been completed.";

            case "ON_HOLD":
                return "Work on this project is temporarily paused.";

            default:
                return "The current project status is not available.";

        }

    };


    // LOADING STATE

    if (loading) {

        return (

            <div className="project-details-state">

                <LoaderCircle className="spinner" size={30} />

                <p>Loading project details...</p>

            </div>

        );

    }


    // ERROR STATE

    if (error || !project) {

        return (

            <div className="project-details-state project-details-error">

                <FolderKanban size={35} />

                <h3>Unable to load project</h3>

                <p>
                    {error || "The requested project could not be found."}
                </p>

                <Link
                    to={backUrl}
                    className="project-details-back"
                >

                    <ArrowLeft size={16} />

                    Back to Projects

                </Link>

            </div>

        );

    }


    return (

        <div className="project-details-page">

            {/* BACK NAVIGATION */}

            <Link
                to={backUrl}
                className="project-details-back"
            >

                <ArrowLeft size={17} />

                Back to Projects

            </Link>


            {/* PROJECT HEADING */}

            <div className="project-details-heading">

                <div className="project-details-title">

                    <div className="project-details-icon">

                        <FolderKanban size={25} />

                    </div>

                    <div>

                        <span className="workspace-eyebrow">
                            PROJECT DETAILS
                        </span>

                        <h2>{project.projectName}</h2>

                        <p>
                            Project information and progress overview.
                        </p>

                    </div>

                </div>


                <span
                    className={`workspace-project-status project-details-status ${project.status?.toLowerCase() || ""}`}
                >
                    {formatStatus(project.status)}
                </span>

            </div>


            {/* PROJECT INFORMATION */}

            <div className="project-details-grid">

                {/* PROJECT OVERVIEW */}

                <section className="project-details-card">

                    <div className="project-details-card-heading">

                        <FileText size={19} />

                        <h3>Project Overview</h3>

                    </div>


                    <div className="project-details-description">

                        <span>Description</span>

                        <p>
                            {project.description ||
                                "No description provided for this project."}
                        </p>

                    </div>


                    <div className="project-details-info-list">

                        <div className="project-details-info-item">

                            <span>Start Date</span>

                            <strong>
                                {formatDate(project.startDate)}
                            </strong>

                        </div>


                        <div className="project-details-info-item">

                            <span>Due Date</span>

                            <strong>
                                {formatDate(project.dueDate)}
                            </strong>

                        </div>


                        <div className="project-details-info-item">

                            <span>Created On</span>

                            <strong>
                                {formatDate(project.createdAt)}
                            </strong>

                        </div>


                        <div className="project-details-info-item">

                            <span>Last Updated</span>

                            <strong>
                                {formatDate(project.updatedAt)}
                            </strong>

                        </div>

                    </div>

                </section>


                {/* CURRENT STATUS */}

                <section className="project-details-card project-details-status-card">

                    <div className="project-details-card-heading">

                        <Clock3 size={19} />

                        <h3>Current Status</h3>

                    </div>


                    <span
                        className={`workspace-project-status project-details-status ${project.status?.toLowerCase() || ""}`}
                    >
                        {formatStatus(project.status)}
                    </span>


                    <p className="project-status-description">

                        {getStatusDescription(project.status)}

                    </p>

                </section>

            </div>


            {/* PROJECT TASKS */}

            <ProjectTasks
                workspaceId={workspaceId}
                projectId={projectId}
            />

        </div>

    );

}

export default ProjectDetails;