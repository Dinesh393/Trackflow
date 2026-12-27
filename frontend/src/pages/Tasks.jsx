import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    ListTodo,
    CircleDashed,
    Clock3,
    CheckCircle2,
    CalendarDays,
    Pencil,
    Trash2,
    X,
    ChevronDown,
    AlertCircle,
    RefreshCw,
    ClipboardList,
} from "lucide-react";

import { apiRequest } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";
import ConfirmDialog from "../components/notifications/ConfirmDialog";

import "./tasks.css";

const INITIAL_FORM = {
    taskTitle: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    startDate: "",
    dueDate: "",
    projectId: "",
};

const STATUS_OPTIONS = [
    { value: "TODO", label: "To Do" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
];

const PRIORITY_OPTIONS = [
    { value: "LOW", label: "Minimal" },
    { value: "MEDIUM", label: "Moderate" },
    { value: "HIGH", label: "Immediate" },
];

function formatDate(date) {
    if (!date) return "No due date";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function getStatusLabel(status) {
    return STATUS_OPTIONS.find((item) => item.value === status)?.label || status;
}

function getPriorityLabel(priority) {
    return PRIORITY_OPTIONS.find((item) => item.value === priority)?.label || priority;
}

function Tasks() {
    const { showToast } = useToast();

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    // The dashboard can link here with ?status=COMPLETED.
    const [statusFilter, setStatusFilter] = useState(
        () => new URLSearchParams(window.location.search).get("status") === "COMPLETED"
            ? "COMPLETED"
            : "ALL"
    );
    const [priorityFilter, setPriorityFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);

    const [saving, setSaving] = useState(false);
    const [deletingTask, setDeletingTask] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [updatingTaskId, setUpdatingTaskId] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            setPageError("");

            const [taskData, projectData] = await Promise.all([
                apiRequest("/api/tasks"),
                apiRequest("/api/projects"),
            ]);

            setTasks(Array.isArray(taskData) ? taskData : []);
            setProjects(Array.isArray(projectData) ? projectData : []);
        } catch (error) {
            setPageError(error.message || "Unable to load tasks.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Task statistics
    const stats = useMemo(() => ({
        total: tasks.length,
        todo: tasks.filter((task) => task.status === "TODO").length,
        inProgress: tasks.filter((task) => task.status === "IN_PROGRESS").length,
        completed: tasks.filter((task) => task.status === "COMPLETED").length,
    }), [tasks]);

    // Search and filters
    const filteredTasks = useMemo(() => {
        return tasks
            .filter((task) => {
                const search = searchTerm.toLowerCase().trim();

                const matchesSearch =
                    !search ||
                    task.taskTitle?.toLowerCase().includes(search) ||
                    task.description?.toLowerCase().includes(search) ||
                    task.projectName?.toLowerCase().includes(search);

                const matchesStatus =
                    statusFilter === "ALL" || task.status === statusFilter;

                const matchesPriority =
                    priorityFilter === "ALL" || task.priority === priorityFilter;

                return matchesSearch && matchesStatus && matchesPriority;
            })
            .sort((a, b) => {
                if (a.status === "COMPLETED" && b.status !== "COMPLETED") return 1;
                if (a.status !== "COMPLETED" && b.status === "COMPLETED") return -1;

                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;

                return a.dueDate.localeCompare(b.dueDate);
            });
    }, [tasks, searchTerm, statusFilter, priorityFilter]);

    const openCreateModal = () => {
        setEditingTask(null);

        setForm({
            ...INITIAL_FORM,
            projectId: projects.length === 1
                ? String(projects[0].projectId)
                : "",
        });

        setModalOpen(true);
    };

    const openEditModal = (task) => {
        setEditingTask(task);

        setForm({
            taskTitle: task.taskTitle || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            startDate: task.startDate || "",
            dueDate: task.dueDate || "",
            projectId: String(task.projectId),
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingTask(null);
        setForm(INITIAL_FORM);
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.taskTitle.trim()) {
            showToast("Please enter a task title.", "error");
            return;
        }

        if (!editingTask && !form.projectId) {
            showToast("Please select a project.", "error");
            return;
        }

        if (
            form.startDate &&
            form.dueDate &&
            form.dueDate < form.startDate
        ) {
            showToast("Due date cannot be before the start date.", "error");
            return;
        }

        const requestData = {
            taskTitle: form.taskTitle.trim(),
            description: form.description.trim(),
            status: form.status,
            priority: form.priority,
            startDate: form.startDate || null,
            dueDate: form.dueDate || null,
        };

        const projectId = editingTask
            ? editingTask.projectId
            : form.projectId;

        try {
            setSaving(true);

            if (editingTask) {
                await apiRequest(
                    `/api/projects/${projectId}/tasks/${editingTask.taskId}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(requestData),
                    }
                );

                showToast("Task updated successfully.", "success");
            } else {
                await apiRequest(
                    `/api/projects/${projectId}/tasks`,
                    {
                        method: "POST",
                        body: JSON.stringify(requestData),
                    }
                );

                showToast("Task created successfully.", "success");
            }

            setModalOpen(false);
            setEditingTask(null);
            setForm(INITIAL_FORM);

            await fetchData();
        } catch (error) {
            showToast(error.message || "Unable to save task.", "error");
        } finally {
            setSaving(false);
        }
    };

    // Quick status update
    const handleStatusChange = async (task, newStatus) => {
        if (task.status === newStatus) return;

        const requestData = {
            taskTitle: task.taskTitle,
            description: task.description || "",
            status: newStatus,
            priority: task.priority,
            startDate: task.startDate || null,
            dueDate: task.dueDate || null,
        };

        try {
            setUpdatingTaskId(task.taskId);

            await apiRequest(
                `/api/projects/${task.projectId}/tasks/${task.taskId}`,
                {
                    method: "PUT",
                    body: JSON.stringify(requestData),
                }
            );

            setTasks((previous) =>
                previous.map((item) =>
                    item.taskId === task.taskId
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            showToast("Task status updated.", "success");
        } catch (error) {
            showToast(error.message || "Unable to update task status.", "error");
        } finally {
            setUpdatingTaskId(null);
        }
    };

    // Delete task
    const handleDelete = async () => {
        if (!deletingTask) return;

        try {
            setDeleting(true);

            await apiRequest(
                `/api/projects/${deletingTask.projectId}/tasks/${deletingTask.taskId}`,
                { method: "DELETE" }
            );

            setTasks((previous) =>
                previous.filter((task) => task.taskId !== deletingTask.taskId)
            );

            showToast("Task deleted successfully.", "success");
            setDeletingTask(null);
        } catch (error) {
            showToast(error.message || "Unable to delete task.", "error");
        } finally {
            setDeleting(false);
        }
    };

    const getProjectName = (task) => {
        if (task.projectName) return task.projectName;

        const project = projects.find(
            (item) => item.projectId === task.projectId
        );

        return project?.projectName || "Unknown project";
    };

    if (loading) {
        return (
            <section className="tasks-page">
                <div className="tasks-loading">
                    <div className="tasks-loader"></div>
                    <p>Loading your tasks...</p>
                </div>
            </section>
        );
    }

    if (pageError) {
        return (
            <section className="tasks-page">
                <div className="tasks-error">
                    <AlertCircle size={30} />
                    <h2>Couldn't load tasks</h2>
                    <p>{pageError}</p>

                    <button className="tasks-primary-btn" onClick={() => {
                        setLoading(true);
                        fetchData();
                    }}>
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="tasks-page">

            {/* Page Header */}
            <div className="tasks-header">
                <div>
                    <span className="tasks-eyebrow">WORKSPACE OVERVIEW</span>
                    <h1>My Tasks</h1>
                    <p>Keep track of your work and stay focused on what matters.</p>
                </div>

                <button
                    className="tasks-primary-btn"
                    onClick={openCreateModal}
                    disabled={projects.length === 0}
                    title={projects.length === 0 ? "Create a project first" : ""}
                >
                    <Plus size={18} />
                    Create Task
                </button>
            </div>

            {/* Statistics */}
            <div className="tasks-stats-grid">

                <div className="tasks-stat-card">
                    <div className="tasks-stat-icon total">
                        <ListTodo size={21} />
                    </div>
                    <div>
                        <span>Total Tasks</span>
                        <h2>{stats.total}</h2>
                    </div>
                </div>

                <div className="tasks-stat-card">
                    <div className="tasks-stat-icon todo">
                        <CircleDashed size={21} />
                    </div>
                    <div>
                        <span>To Do</span>
                        <h2>{stats.todo}</h2>
                    </div>
                </div>

                <div className="tasks-stat-card">
                    <div className="tasks-stat-icon progress">
                        <Clock3 size={21} />
                    </div>
                    <div>
                        <span>In Progress</span>
                        <h2>{stats.inProgress}</h2>
                    </div>
                </div>

                <div className="tasks-stat-card">
                    <div className="tasks-stat-icon completed">
                        <CheckCircle2 size={21} />
                    </div>
                    <div>
                        <span>Completed</span>
                        <h2>{stats.completed}</h2>
                    </div>
                </div>

            </div>

            {/* Task List */}
            <div className="tasks-content-card">

                <div className="tasks-content-header">
                    <div>
                        <h2>All Tasks</h2>
                        <p>{filteredTasks.length} tasks found</p>
                    </div>

                    <button
                        className="tasks-refresh-btn"
                        onClick={fetchData}
                        title="Refresh tasks"
                    >
                        <RefreshCw size={16} />
                    </button>
                </div>

                {/* Filters */}
                <div className="tasks-toolbar">

                    <div className="tasks-search">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search tasks or projects..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />

                        {searchTerm && (
                            <button onClick={() => setSearchTerm("")}>
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <div className="tasks-filter">
                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="ALL">All Statuses</option>
                            {STATUS_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={15} />
                    </div>

                    <div className="tasks-filter">
                        <select
                            value={priorityFilter}
                            onChange={(event) => setPriorityFilter(event.target.value)}
                        >
                            <option value="ALL">All Priorities</option>
                            {PRIORITY_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={15} />
                    </div>

                </div>

                {/* Tasks Table */}
                {filteredTasks.length > 0 ? (

                    <div className="tasks-table-wrapper">
                        <table className="tasks-table">
                            <thead>
                                <tr>
                                    <th>TASK</th>
                                    <th>PROJECT</th>
                                    <th>PRIORITY</th>
                                    <th>DUE DATE</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTasks.map((task) => (
                                    <tr key={task.taskId}>

                                        <td className="tasks-title-cell">
                                            <div className="tasks-title-content">
                                                <strong>{task.taskTitle}</strong>
                                                {task.description && (
                                                    <span>{task.description}</span>
                                                )}
                                            </div>
                                        </td>

                                        <td>
                                            <span className="tasks-project-name">
                                                {getProjectName(task)}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`tasks-priority priority-${task.priority?.toLowerCase()}`}>
                                                <span className="priority-dot"></span>
                                                {getPriorityLabel(task.priority)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="tasks-date">
                                                <CalendarDays size={15} />
                                                <span>{formatDate(task.dueDate)}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="tasks-status-select">
                                                <select
                                                    value={task.status}
                                                    disabled={updatingTaskId === task.taskId}
                                                    className={`status-${task.status?.toLowerCase()}`}
                                                    onChange={(event) =>
                                                        handleStatusChange(task, event.target.value)
                                                    }
                                                >
                                                    {STATUS_OPTIONS.map((option) => (
                                                        <option
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown size={13} />
                                            </div>
                                        </td>

                                        <td>
                                            <div className="tasks-actions">
                                                <button
                                                    className="tasks-action-btn edit"
                                                    onClick={() => openEditModal(task)}
                                                    title="Edit task"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="tasks-action-btn delete"
                                                    onClick={() => setDeletingTask(task)}
                                                    title="Delete task"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                ) : (

                    <div className="tasks-empty">
                        <div className="tasks-empty-icon">
                            <ClipboardList size={30} />
                        </div>

                        <h3>
                            {tasks.length === 0
                                ? "No tasks yet"
                                : "No matching tasks"}
                        </h3>

                        <p>
                            {tasks.length === 0
                                ? "Create your first task and start organizing your work."
                                : "Try changing your search or filter settings."}
                        </p>

                        {tasks.length === 0 && projects.length > 0 && (
                            <button
                                className="tasks-primary-btn"
                                onClick={openCreateModal}
                            >
                                <Plus size={17} />
                                Create Your First Task
                            </button>
                        )}

                        {tasks.length === 0 && projects.length === 0 && (
                            <p className="tasks-empty-hint">
                                Create a project before adding tasks.
                            </p>
                        )}
                    </div>

                )}

            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div
                    className="tasks-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className="tasks-modal">

                        <div className="tasks-modal-header">
                            <div>
                                <span className="tasks-eyebrow">
                                    TASK MANAGEMENT
                                </span>

                                <h2>
                                    {editingTask ? "Edit Task" : "Create New Task"}
                                </h2>

                                <p>
                                    {editingTask
                                        ? "Update the details of your task."
                                        : "Add a new task to one of your projects."}
                                </p>
                            </div>

                            <button
                                className="tasks-modal-close"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            {!editingTask && (
                                <div className="tasks-form-group">
                                    <label htmlFor="projectId">
                                        Project <span>*</span>
                                    </label>

                                    <select
                                        id="projectId"
                                        name="projectId"
                                        value={form.projectId}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select a project</option>

                                        {projects.map((project) => (
                                            <option
                                                key={project.projectId}
                                                value={project.projectId}
                                            >
                                                {project.projectName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {editingTask && (
                                <div className="tasks-edit-project">
                                    <span>PROJECT</span>
                                    <strong>{getProjectName(editingTask)}</strong>
                                </div>
                            )}

                            <div className="tasks-form-group">
                                <label htmlFor="taskTitle">
                                    Task Title <span>*</span>
                                </label>

                                <input
                                    id="taskTitle"
                                    name="taskTitle"
                                    type="text"
                                    maxLength={150}
                                    placeholder="What needs to be done?"
                                    value={form.taskTitle}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="tasks-form-group">
                                <label htmlFor="description">Description</label>

                                <textarea
                                    id="description"
                                    name="description"
                                    maxLength={1000}
                                    rows={3}
                                    placeholder="Add some details about this task..."
                                    value={form.description}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="tasks-form-row">

                                <div className="tasks-form-group">
                                    <label htmlFor="priority">Priority</label>

                                    <select
                                        id="priority"
                                        name="priority"
                                        value={form.priority}
                                        onChange={handleInputChange}
                                    >
                                        {PRIORITY_OPTIONS.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="tasks-form-group">
                                    <label htmlFor="status">Status</label>

                                    <select
                                        id="status"
                                        name="status"
                                        value={form.status}
                                        onChange={handleInputChange}
                                    >
                                        {STATUS_OPTIONS.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </div>

                            <div className="tasks-form-row">

                                <div className="tasks-form-group">
                                    <label htmlFor="startDate">Start Date</label>

                                    <input
                                        id="startDate"
                                        name="startDate"
                                        type="date"
                                        value={form.startDate}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div className="tasks-form-group">
                                    <label htmlFor="dueDate">Due Date</label>

                                    <input
                                        id="dueDate"
                                        name="dueDate"
                                        type="date"
                                        min={form.startDate || undefined}
                                        value={form.dueDate}
                                        onChange={handleInputChange}
                                    />
                                </div>

                            </div>

                            <div className="tasks-modal-footer">
                                <button
                                    type="button"
                                    className="tasks-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="tasks-primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTask
                                            ? "Save Changes"
                                            : "Create Task"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={Boolean(deletingTask)}
                title="Delete Task?"
                message={
                    deletingTask
                        ? `Are you sure you want to delete "${deletingTask.taskTitle}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete Task"
                onCancel={() => setDeletingTask(null)}
                onConfirm={handleDelete}
                loading={deleting}
            />

        </section>
    );
}

export default Tasks;