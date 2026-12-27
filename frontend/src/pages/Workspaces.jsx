import React, {
    useEffect,
    useMemo,
    useState
} from "react";
import ConfirmDialog from "../components/notifications/ConfirmDialog";
import { useNavigate } from "react-router-dom";

import {
    BriefcaseBusiness,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    FolderKanban,
    Users,
    Building2,
    CalendarDays,
    RefreshCw
} from "lucide-react";

import { apiRequest } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";

import "./Workspaces.css";


const INITIAL_FORM = {
    workspaceName: "",
    description: "",
    workspaceType: "PERSONAL",
    mode: ""
};


function Workspaces() {

    const [workspaces, setWorkspaces] = useState([]);
		const [workspaceToDelete, setWorkspaceToDelete] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const { showToast } = useToast();

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    const [showModal, setShowModal] = useState(false);
    const [editingWorkspace, setEditingWorkspace] = useState(null);

    const [formData, setFormData] = useState(INITIAL_FORM);

    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const [deletingId, setDeletingId] = useState(null);


    // --------------------------------
    // FETCH WORKSPACES
    // --------------------------------

    const fetchWorkspaces = async () => {

        try {

            setLoading(true);
            setError("");

            const data = await apiRequest("/api/workspaces");

            setWorkspaces(data);

        } catch (err) {

            setError(err.message || "Unable to load workspaces.");

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {
        fetchWorkspaces();
    }, []);


    // --------------------------------
    // STATISTICS
    // --------------------------------

    const statistics = useMemo(() => {

        return {
            total: workspaces.length,

            personal: workspaces.filter(
                w => w.workspaceType === "PERSONAL"
            ).length,

            team: workspaces.filter(
                w => w.workspaceType === "TEAM"
            ).length,

            business: workspaces.filter(
                w => w.workspaceType === "BUSINESS"
            ).length
        };

    }, [workspaces]);


    // --------------------------------
    // SEARCH AND FILTER
    // --------------------------------

    const filteredWorkspaces = useMemo(() => {

        return workspaces.filter(workspace => {

            const matchesSearch =
                workspace.workspaceName
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                (workspace.description || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "ALL" ||
                workspace.workspaceType === filter;

            return matchesSearch && matchesFilter;

        });

    }, [workspaces, search, filter]);


    // --------------------------------
    // OPEN CREATE MODAL
    // --------------------------------

    const openCreateModal = () => {

        setEditingWorkspace(null);
        setFormData(INITIAL_FORM);
        setFormError("");
        setShowModal(true);

    };


    // --------------------------------
    // OPEN EDIT MODAL
    // --------------------------------

    const openEditModal = (workspace) => {

        setEditingWorkspace(workspace);

        setFormData({
            workspaceName: workspace.workspaceName || "",
            description: workspace.description || "",
            workspaceType: workspace.workspaceType || "PERSONAL",
            mode: workspace.mode || "PROJECT_MANAGEMENT"
        });

        setFormError("");
        setShowModal(true);

    };


    // --------------------------------
    // CLOSE MODAL
    // --------------------------------

    const closeModal = () => {

        if (saving) return;

        setShowModal(false);
        setEditingWorkspace(null);
        setFormData(INITIAL_FORM);
        setFormError("");

    };


    // --------------------------------
    // HANDLE INPUT
    // --------------------------------

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

    };


    // --------------------------------
    // CREATE / UPDATE WORKSPACE
    // --------------------------------

    const handleSubmit = async (e) => {

        e.preventDefault();

        setFormError("");

        const workspaceName = formData.workspaceName.trim();

        if (!workspaceName) {
            setFormError("Workspace name is required.");
            return;
        }

        if (workspaceName.length > 100) {
            setFormError("Workspace name cannot exceed 100 characters.");
            return;
        }

        if (formData.description.length > 500) {
            setFormError("Description cannot exceed 500 characters.");
            return;
        }

        if (!formData.mode) {
            setFormError("Choose what this workspace is for.");
            return;
        }

        const payload = {
            mode: formData.mode,
            workspaceName,
            description: formData.description.trim(),
            workspaceType: formData.workspaceType
        };

        try {

            setSaving(true);

            const isEditing = Boolean(editingWorkspace);

            if (isEditing) {

                await apiRequest(
                    `/api/workspaces/${editingWorkspace.workspaceId}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload)
                    }
                );

            } else {

                await apiRequest(
                    "/api/workspaces",
                    {
                        method: "POST",
                        body: JSON.stringify(payload)
                    }
                );

            }

            setShowModal(false);
            setEditingWorkspace(null);
            setFormData(INITIAL_FORM);

            await fetchWorkspaces();

            showToast(
                isEditing
                    ? "Workspace updated successfully!"
                    : "Workspace created successfully!",
                "success"
            );

        } catch (err) {

            setFormError(
                err.message || "Unable to save workspace."
            );

            showToast(
                err.message || "Unable to save workspace.",
                "error"
            );

        } finally {

            setSaving(false);

        }
    };


    // --------------------------------
    // DELETE WORKSPACE
    // --------------------------------

	const handleDelete = async () => {

	    if (!workspaceToDelete) return;

	    const workspace = workspaceToDelete;

	    try {

	        setDeletingId(workspace.workspaceId);

	        await apiRequest(
	            `/api/workspaces/${workspace.workspaceId}`,
	            {
	                method: "DELETE"
	            }
	        );

	        setWorkspaces(prev =>
	            prev.filter(
	                w => w.workspaceId !== workspace.workspaceId
	            )
	        );

	        setWorkspaceToDelete(null);

	        showToast(
	            "Workspace deleted successfully!",
	            "success"
	        );

	    } catch (err) {

	        showToast(
	            err.message || "Unable to delete workspace.",
	            "error"
	        );

	    } finally {

	        setDeletingId(null);

	    }
	};


    // --------------------------------
    // FORMAT DATE
    // --------------------------------

    const formatDate = (date) => {

        if (!date) return "Recently created";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    };


    // --------------------------------
    // WORKSPACE ICON
    // --------------------------------

    const getWorkspaceIcon = (type) => {

        switch (type) {

            case "TEAM":
                return Users;

            case "BUSINESS":
                return Building2;

            default:
                return BriefcaseBusiness;

        }
    };


    // --------------------------------
    // RENDER
    // --------------------------------

    return (

        <section className="workspaces-page">

            {/* HEADER */}

            <div className="workspaces-header">

                <div>

                    <div className="dashboard-eyebrow">
                        ORGANIZE YOUR WORK
                    </div>

                    <h1>Workspaces</h1>

                    <p>
                        Manage your personal and professional environments.
                    </p>

                </div>

                <button
                    className="workspace-create-btn"
                    onClick={openCreateModal}
                >
                    <Plus size={18} />
                    Create Workspace
                </button>

            </div>


            {/* STATISTICS */}

            <div className="workspace-stats">

                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon">
                        <FolderKanban />
                    </div>

                    <div>
                        <span>Total Workspaces</span>
                        <h2>{statistics.total}</h2>
                    </div>

                </div>


                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon personal">
                        <BriefcaseBusiness />
                    </div>

                    <div>
                        <span>Personal</span>
                        <h2>{statistics.personal}</h2>
                    </div>

                </div>


                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon team">
                        <Users />
                    </div>

                    <div>
                        <span>Team</span>
                        <h2>{statistics.team}</h2>
                    </div>

                </div>


                <div className="workspace-stat-card">

                    <div className="workspace-stat-icon business">
                        <Building2 />
                    </div>

                    <div>
                        <span>Business</span>
                        <h2>{statistics.business}</h2>
                    </div>

                </div>

            </div>


            {/* TOOLBAR */}

            <div className="workspace-toolbar">

                <div className="workspace-search">

                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search workspaces..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={16} />
                        </button>
                    )}

                </div>


                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    className="workspace-filter"
                >
                    <option value="ALL">All Types</option>
                    <option value="PERSONAL">Personal</option>
                    <option value="TEAM">Team</option>
                    <option value="BUSINESS">Business</option>
                </select>


                <button
                    className="workspace-refresh"
                    onClick={fetchWorkspaces}
                    disabled={loading}
                    title="Refresh workspaces"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "workspace-spinning" : ""}
                    />
                </button>

            </div>


            {/* LOADING */}

            {loading && (

                <div className="workspace-state">
                    <RefreshCw className="workspace-spinning" size={28} />
                    <p>Loading your workspaces...</p>
                </div>

            )}


            {/* ERROR */}

            {!loading && error && (

                <div className="workspace-state workspace-error">

                    <p>{error}</p>

                    <button onClick={fetchWorkspaces}>
                        Try Again
                    </button>

                </div>

            )}


            {/* EMPTY */}

            {!loading && !error && workspaces.length === 0 && (

                <div className="workspace-empty">

                    <div className="workspace-empty-icon">
                        <FolderKanban size={34} />
                    </div>

                    <h3>Your workspace journey starts here</h3>

                    <p>
                        Create your first workspace to organize projects,
                        tasks and daily activities.
                    </p>

                    <button
                        className="workspace-create-btn"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        Create Your First Workspace
                    </button>

                </div>

            )}


            {/* NO SEARCH RESULTS */}

            {!loading &&
                !error &&
                workspaces.length > 0 &&
                filteredWorkspaces.length === 0 && (

                    <div className="workspace-state">

                        <Search size={28} />

                        <h3>No matching workspaces</h3>

                        <p>Try another search or filter.</p>

                    </div>

                )}


            {/* WORKSPACE GRID */}

            {!loading && !error && filteredWorkspaces.length > 0 && (

                <div className="workspace-grid">

                    {filteredWorkspaces.map(workspace => {

                        const Icon = getWorkspaceIcon(
                            workspace.workspaceType
                        );

                        return (

                            <article
                                className="workspace-card"
                                key={workspace.workspaceId}
                                onClick={() =>
                                    navigate(`/dashboard/workspaces/${workspace.workspaceId}`)
                                }
                                role="link"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.target !== e.currentTarget) return;

                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        navigate(`/dashboard/workspaces/${workspace.workspaceId}`);
                                    }
                                }}
                            >

                                <div className="workspace-card-top">

                                    <div className="workspace-card-icon">
                                        <Icon size={22} />
                                    </div>

                                    <span className={`workspace-type ${workspace.workspaceType?.toLowerCase()}`}>
                                        {workspace.workspaceType}
                                    </span>

                                </div>


                                <h3>{workspace.workspaceName}</h3>
                                <small className="workspace-mode-label">
                                    {workspace.mode === "DAILY_OPERATIONS" ? "Daily Operations" : "Project Management"}
                                </small>

                                <p className="workspace-description">
                                    {workspace.description ||
                                        "No description added yet."}
                                </p>


                                <div className="workspace-card-footer">

                                    <div>
                                        <CalendarDays size={15} />

                                        <span>
                                            {formatDate(workspace.createdAt)}
                                        </span>
                                    </div>


                                    <div className="workspace-actions">

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openEditModal(workspace);
                                            }}
                                            aria-label="Edit workspace"
                                        >
                                            <Pencil size={16} />
                                        </button>

										<button
										    onClick={(e) => {
										        e.stopPropagation();
										        setWorkspaceToDelete(workspace);
										    }}
										    disabled={deletingId === workspace.workspaceId}
										    aria-label="Delete workspace"
										>
										    <Trash2 size={16} />
										</button>

                                    </div>

                                </div>

                            </article>

                        );

                    })}

                </div>

            )}


            {/* CREATE / EDIT MODAL */}

            {showModal && (

                <div
                    className="workspace-modal-overlay"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >

                    <div
                        className="workspace-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="workspace-modal-title"
                    >

                        <div className="workspace-modal-header">

                            <div>

                                <div className="dashboard-eyebrow">
                                    WORKSPACE SETTINGS
                                </div>

                                <h2 id="workspace-modal-title">
                                    {editingWorkspace
                                        ? "Edit Workspace"
                                        : "Create Workspace"}
                                </h2>

                                <p>
                                    {editingWorkspace
                                        ? "Update your workspace details."
                                        : "Create a space to organize your work."}
                                </p>

                            </div>

                            <button
                                className="workspace-modal-close"
                                onClick={closeModal}
                                disabled={saving}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>

                        </div>


                        <form
                            onSubmit={handleSubmit}
                            className="workspace-form"
                        >

                            <label>
                                Workspace Name

                                <input
                                    type="text"
                                    name="workspaceName"
                                    placeholder="e.g. Personal Workspace"
                                    value={formData.workspaceName}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                    autoFocus
                                />

                            </label>


                            <label>
                                Description

                                <textarea
                                    name="description"
                                    placeholder="What will you use this workspace for?"
                                    value={formData.description}
                                    onChange={handleChange}
                                    maxLength={500}
                                    rows={4}
                                />

                                <span className="workspace-character-count">
                                    {formData.description.length}/500
                                </span>

                            </label>


                            <fieldset className="workspace-mode">
                                <legend>What is this workspace for?</legend>
                                {[
                                    ["DAILY_OPERATIONS", "Daily Operations", "Daily logs, calendar and monthly PDF reports."],
                                    ["PROJECT_MANAGEMENT", "Project Management", "Projects, tasks, deadlines and progress."]
                                ].map(([value, title, text]) => (
                                    <label key={value} className={formData.mode === value ? "selected" : ""}>
                                        <input
                                            type="radio"
                                            name="mode"
                                            value={value}
                                            checked={formData.mode === value}
                                            onChange={handleChange}
                                            disabled={Boolean(editingWorkspace)}
                                        />
                                        <span><strong>{title}</strong><small>{text}</small></span>
                                    </label>
                                ))}
                            </fieldset>

                            <label>
                                Category

                                <select
                                    name="workspaceType"
                                    value={formData.workspaceType}
                                    onChange={handleChange}
                                >
                                    <option value="PERSONAL">
                                        Personal
                                    </option>

                                    <option value="TEAM">
                                        Team
                                    </option>

                                    <option value="BUSINESS">
                                        Business
                                    </option>

                                </select>

                            </label>


                            {formError && (

                                <div className="workspace-form-error">
                                    {formError}
                                </div>

                            )}


                            <div className="workspace-modal-actions">

                                <button
                                    type="button"
                                    className="workspace-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="workspace-submit-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingWorkspace
                                            ? "Save Changes"
                                            : "Create Workspace"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}
			<ConfirmDialog
			    isOpen={Boolean(workspaceToDelete)}
			    title="Delete Workspace?"
			    message={
			        workspaceToDelete
			            ? `Are you sure you want to delete "${workspaceToDelete.workspaceName}"? This action cannot be undone.`
			            : ""
			    }
			    confirmText="Delete Workspace"
			    onCancel={() => setWorkspaceToDelete(null)}
			    onConfirm={handleDelete}
			    loading={deletingId !== null}
			/>

        </section>

    );

}

export default Workspaces;