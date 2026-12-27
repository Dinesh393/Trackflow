import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";

import { useToast } from "../components/notifications/ToastContext";
import ConfirmDialog from "../components/notifications/ConfirmDialog";

import {
    ArrowLeft,
    Plus,
    Search,
    FolderKanban,
    CalendarDays,
    Pencil,
    Trash2,
    X,
    LoaderCircle,
    CircleAlert
} from "lucide-react";

import { apiRequest } from "../api/api";

import "./Projects.css";


const INITIAL_FORM = {
    projectName: "",
    description: "",
    status: "NOT_STARTED",
    startDate: "",
    dueDate: ""
};


const STATUS_OPTIONS = [
    { value: "NOT_STARTED", label: "Not Started" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "ON_HOLD", label: "On Hold" }
];


const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
};


const getStatusLabel = (status) => {
    return STATUS_OPTIONS.find(
        (item) => item.value === status
    )?.label || status;
};


function Projects() {

    const { workspaceId } = useParams();
    const navigate = useNavigate();

    const { showToast } = useToast();

    // If workspaceId exists, this is a workspace-specific page.
    // Otherwise, this is the global Projects page.
    const isWorkspacePage = Boolean(workspaceId);

    const [projects, setProjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const [form, setForm] = useState(INITIAL_FORM);

    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [formError, setFormError] = useState("");

    const [projectToDelete, setProjectToDelete] = useState(null);


    // API URL HELPERS

    const getProjectsUrl = useCallback(() => {

        return isWorkspacePage
            ? `/api/workspaces/${workspaceId}/projects`
            : "/api/projects";

    }, [isWorkspacePage, workspaceId]);


    const getProjectUrl = useCallback((projectId) => {

        return isWorkspacePage
            ? `/api/workspaces/${workspaceId}/projects/${projectId}`
            : `/api/projects/${projectId}`;

    }, [isWorkspacePage, workspaceId]);


    // FETCH PROJECTS

    const fetchProjects = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const data = await apiRequest(getProjectsUrl());

            setProjects(Array.isArray(data) ? data : []);

        } catch (err) {

            setError(err.message || "Unable to load projects.");

        } finally {

            setLoading(false);

        }

    }, [getProjectsUrl]);


    useEffect(() => {

        fetchProjects();

    }, [fetchProjects]);


    // OPEN CREATE MODAL

    const openCreateModal = () => {

        setEditingProject(null);
        setForm(INITIAL_FORM);
        setFormError("");

        setShowModal(true);

    };


    // OPEN EDIT MODAL

    const openEditModal = (project) => {

        setEditingProject(project);

        setForm({
            projectName: project.projectName || "",
            description: project.description || "",
            status: project.status || "NOT_STARTED",
            startDate: project.startDate || "",
            dueDate: project.dueDate || ""
        });

        setFormError("");
        setShowModal(true);

    };


    // CLOSE MODAL

    const closeModal = () => {

        if (saving) return;

        setShowModal(false);
        setEditingProject(null);
        setForm(INITIAL_FORM);
        setFormError("");

    };


    // HANDLE INPUT CHANGES

    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // CREATE / UPDATE PROJECT

    const handleSubmit = async (event) => {

        event.preventDefault();

        setFormError("");

        if (!form.projectName.trim()) {

            setFormError("Project name is required.");
            return;

        }

        if (
            form.startDate &&
            form.dueDate &&
            form.dueDate < form.startDate
        ) {

            setFormError("Due date cannot be earlier than the start date.");
            return;

        }

        const isEditing = Boolean(editingProject);

        const payload = {
            ...form,
            projectName: form.projectName.trim(),
            description: form.description.trim()
        };

        try {

            setSaving(true);

            if (isEditing) {

                await apiRequest(
                    getProjectUrl(editingProject.projectId),
                    {
                        method: "PUT",
                        body: JSON.stringify(payload)
                    }
                );

            } else {

                await apiRequest(
                    getProjectsUrl(),
                    {
                        method: "POST",
                        body: JSON.stringify(payload)
                    }
                );

            }

            setShowModal(false);
            setEditingProject(null);
            setForm(INITIAL_FORM);
            setFormError("");

            await fetchProjects();

            showToast(
                isEditing
                    ? "Project updated successfully!"
                    : "Project created successfully!",
                "success"
            );

        } catch (err) {

            setFormError(
                err.message || "Unable to save project."
            );

            showToast(
                err.message || "Unable to save project.",
                "error"
            );

        } finally {

            setSaving(false);

        }

    };


    // DELETE PROJECT

    const handleDelete = async () => {

        if (!projectToDelete) return;

        const project = projectToDelete;

        try {

            setDeletingId(project.projectId);
            setError("");

            await apiRequest(
                getProjectUrl(project.projectId),
                {
                    method: "DELETE"
                }
            );

            setProjects((previous) =>
                previous.filter(
                    (item) => item.projectId !== project.projectId
                )
            );

            setProjectToDelete(null);

            showToast(
                "Project deleted successfully!",
                "success"
            );

        } catch (err) {

            setError(err.message || "Unable to delete project.");

            showToast(
                err.message || "Unable to delete project.",
                "error"
            );

        } finally {

            setDeletingId(null);

        }

    };


    // SEARCH AND FILTER

    const filteredProjects = projects.filter((project) => {

        const matchesSearch =
            project.projectName
                ?.toLowerCase()
                .includes(search.toLowerCase()) ||
            project.description
                ?.toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "ALL" ||
            project.status === statusFilter;

        return matchesSearch && matchesStatus;

    });


    // PROJECT STATISTICS

    const totalProjects = projects.length;

    const inProgressCount = projects.filter(
        (project) => project.status === "IN_PROGRESS"
    ).length;

    const completedCount = projects.filter(
        (project) => project.status === "COMPLETED"
    ).length;


    // NAVIGATION

    const handleBack = () => {

        if (isWorkspacePage) {

            navigate(`/dashboard/workspaces/${workspaceId}`);

        } else {

            navigate("/dashboard");

        }

    };


    const getProjectDetailsUrl = (project) => {

        return isWorkspacePage
            ? `/dashboard/workspaces/${workspaceId}/projects/${project.projectId}`
            : `/dashboard/projects/${project.projectId}`;

    };


    return (

        <div className="projects-page">

            {/* HEADER */}

            <div className="projects-header">

                <div className="projects-heading">

                    {isWorkspacePage && (
                        <button
                            className="projects-back-btn"
                            onClick={handleBack}
                            aria-label="Back to workspace"
                        >
                            <ArrowLeft size={18} />
                        </button>
                    )}

                    <div>

                        <span className="projects-eyebrow">
                            {isWorkspacePage ? "WORKSPACE" : "PROJECT MANAGEMENT"}
                        </span>

                        <h1>Projects</h1>

                        <p>
                            {isWorkspacePage
                                ? "Organize and manage the projects in this workspace."
                                : "View and manage all your personal and workspace projects."}
                        </p>

                    </div>

                </div>


                <button
                    className="projects-create-btn"
                    onClick={openCreateModal}
                >
                    <Plus size={18} />
                    Create Project
                </button>

            </div>


            {/* STATISTICS */}

            <div className="projects-stats">

                <div className="projects-stat-card">

                    <div className="projects-stat-icon">
                        <FolderKanban size={20} />
                    </div>

                    <div>
                        <span>Total Projects</span>
                        <h2>{totalProjects}</h2>
                    </div>

                </div>


                <div className="projects-stat-card">

                    <div className="projects-stat-icon">
                        <CalendarDays size={20} />
                    </div>

                    <div>
                        <span>In Progress</span>
                        <h2>{inProgressCount}</h2>
                    </div>

                </div>


                <div className="projects-stat-card">

                    <div className="projects-stat-icon">
                        <FolderKanban size={20} />
                    </div>

                    <div>
                        <span>Completed</span>
                        <h2>{completedCount}</h2>
                    </div>

                </div>

            </div>


            {/* PROJECT LIST */}

            <section className="projects-section">

                <div className="projects-section-heading">

                    <div>

                        <h2>Your Projects</h2>

                        <p>
                            {totalProjects} project{totalProjects !== 1 ? "s" : ""}
                            {isWorkspacePage
                                ? " in this workspace"
                                : " in total"}
                        </p>

                    </div>

                </div>


                {/* SEARCH AND FILTERS */}

                <div className="projects-toolbar">

                    <div className="projects-search">

                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Search projects..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            aria-label="Search projects"
                        />

                    </div>


                    <select
                        className="projects-filter"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                        aria-label="Filter projects by status"
                    >

                        <option value="ALL">All Statuses</option>

                        {STATUS_OPTIONS.map((status) => (

                            <option
                                key={status.value}
                                value={status.value}
                            >
                                {status.label}
                            </option>

                        ))}

                    </select>

                </div>


                {/* ERROR */}

                {error && (

                    <div className="projects-error" role="alert">

                        <CircleAlert size={18} />

                        <span>{error}</span>

                        <button onClick={fetchProjects}>
                            Retry
                        </button>

                    </div>

                )}


                {/* LOADING / EMPTY / PROJECTS */}

                {loading ? (

                    <div className="projects-loading">

                        <LoaderCircle className="projects-spinner" size={28} />

                        <p>Loading projects...</p>

                    </div>

                ) : filteredProjects.length === 0 ? (

                    <div className="projects-empty">

                        <div className="projects-empty-icon">
                            <FolderKanban size={30} />
                        </div>

                        {projects.length === 0 ? (

                            <>

                                <h3>No projects yet</h3>

                                <p>
                                    Create your first project and start organizing
                                    your work.
                                </p>

                                <button
                                    className="projects-create-btn"
                                    onClick={openCreateModal}
                                >
                                    <Plus size={18} />
                                    Create Project
                                </button>

                            </>

                        ) : (

                            <>

                                <h3>No matching projects</h3>

                                <p>
                                    Try changing your search or status filter.
                                </p>

                            </>

                        )}

                    </div>

                ) : (

                    <div className="projects-grid">

                        {filteredProjects.map((project) => (

                            <article
                                className="project-card"
                                key={project.projectId}
                            >

                                <div className="project-card-top">

                                    <div className="project-card-icon">
                                        <FolderKanban size={21} />
                                    </div>


                                    <div className="project-card-actions">

                                        <button
                                            onClick={() => openEditModal(project)}
                                            aria-label={`Edit ${project.projectName}`}
                                            title="Edit project"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            className="project-delete-btn"
                                            onClick={() =>
                                                setProjectToDelete(project)
                                            }
                                            disabled={
                                                deletingId === project.projectId
                                            }
                                            aria-label={`Delete ${project.projectName}`}
                                            title="Delete project"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>

                                </div>


                                <Link
                                    to={getProjectDetailsUrl(project)}
                                    className="project-name-link"
                                >
                                    {project.projectName}
                                </Link>


                                {!isWorkspacePage && (

                                    <span className="project-workspace-label">

                                        {project.workspaceId
                                            ? "Workspace Project"
                                            : "Personal Project"}

                                    </span>

                                )}


                                <p className="project-description">
                                    {project.description ||
                                        "No description provided."}
                                </p>


                                <div className="project-card-status">

                                    <span
                                        className={`project-status status-${project.status?.toLowerCase()}`}
                                    >
                                        {getStatusLabel(project.status)}
                                    </span>

                                </div>


                                <div className="project-card-dates">

                                    <div>
                                        <span>Start Date</span>
                                        <strong>
                                            {formatDate(project.startDate)}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Due Date</span>
                                        <strong>
                                            {formatDate(project.dueDate)}
                                        </strong>
                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </section>


            {/* CREATE / EDIT MODAL */}

            {showModal && (

                <div
                    className="projects-modal-overlay"
                    onMouseDown={(event) => {

                        if (event.target === event.currentTarget) {
                            closeModal();
                        }

                    }}
                >

                    <div
                        className="projects-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-modal-title"
                    >

                        <div className="projects-modal-header">

                            <div>

                                <span className="projects-eyebrow">
                                    PROJECT MANAGEMENT
                                </span>

                                <h2 id="project-modal-title">
                                    {editingProject
                                        ? "Edit Project"
                                        : "Create Project"}
                                </h2>

                            </div>

                            <button
                                onClick={closeModal}
                                disabled={saving}
                                aria-label="Close dialog"
                            >
                                <X size={20} />
                            </button>

                        </div>


                        <form
                            className="projects-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="projects-form-group">

                                <label htmlFor="projectName">
                                    Project Name *
                                </label>

                                <input
                                    id="projectName"
                                    name="projectName"
                                    type="text"
                                    placeholder="Enter project name"
                                    value={form.projectName}
                                    onChange={handleChange}
                                    required
                                    maxLength={150}
                                />

                            </div>


                            <div className="projects-form-group">

                                <label htmlFor="description">
                                    Description
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="Describe what this project is about..."
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={4}
                                    maxLength={255}
                                />

                            </div>


                            <div className="projects-form-group">

                                <label htmlFor="status">
                                    Project Status
                                </label>

                                <select
                                    id="status"
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >

                                    {STATUS_OPTIONS.map((status) => (

                                        <option
                                            key={status.value}
                                            value={status.value}
                                        >
                                            {status.label}
                                        </option>

                                    ))}

                                </select>

                            </div>


                            <div className="projects-form-row">

                                <div className="projects-form-group">

                                    <label htmlFor="startDate">
                                        Start Date
                                    </label>

                                    <input
                                        id="startDate"
                                        name="startDate"
                                        type="date"
                                        value={form.startDate}
                                        onChange={handleChange}
                                    />

                                </div>


                                <div className="projects-form-group">

                                    <label htmlFor="dueDate">
                                        Due Date
                                    </label>

                                    <input
                                        id="dueDate"
                                        name="dueDate"
                                        type="date"
                                        min={form.startDate || undefined}
                                        value={form.dueDate}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>


                            {formError && (

                                <div
                                    className="projects-form-error"
                                    role="alert"
                                >
                                    <CircleAlert size={16} />
                                    {formError}
                                </div>

                            )}


                            <div className="projects-modal-footer">

                                <button
                                    type="button"
                                    className="projects-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="projects-create-btn"
                                    disabled={saving}
                                >

                                    {saving ? (

                                        <>
                                            <LoaderCircle
                                                size={17}
                                                className="projects-spinner"
                                            />
                                            Saving...
                                        </>

                                    ) : (

                                        editingProject
                                            ? "Save Changes"
                                            : "Create Project"

                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* DELETE PROJECT CONFIRMATION */}

            <ConfirmDialog
                isOpen={Boolean(projectToDelete)}
                title="Delete Project?"
                message={
                    projectToDelete
                        ? `Are you sure you want to delete "${projectToDelete.projectName}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete Project"
                onCancel={() => setProjectToDelete(null)}
                onConfirm={handleDelete}
                loading={deletingId !== null}
            />

        </div>

    );

}

export default Projects;