import React, { useCallback, useEffect, useState } from "react";

import {
    Plus,
    Search,
    ListTodo,
    Pencil,
    Trash2,
    CalendarDays,
    Flag,
    X,
    LoaderCircle,
    RefreshCw,
    Clock3,
    AlertCircle
} from "lucide-react";

import "./ProjectTasks.css";

import { apiRequest } from "../api/api";
import { useToast } from "./notifications/ToastContext";
import ConfirmDialog from "./notifications/ConfirmDialog";

const INITIAL_FORM = {
    taskTitle: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    startDate: "",
    dueDate: ""
};

const STATUSES = [
    { value: "TODO", label: "To Do" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "BLOCKED", label: "Blocked" }
];

const PRIORITIES = [
    { value: "LOW", label: "Minimal" },
    { value: "MEDIUM", label: "Moderate" },
    { value: "HIGH", label: "Immediate" },
    { value: "URGENT", label: "Urgent" }
];

function ProjectTasks({ workspaceId, projectId }) {

    const { showToast } = useToast();

    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [priorityFilter, setPriorityFilter] = useState("ALL");

    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    // DELETE CONFIRMATION
    const [taskToDelete, setTaskToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

	const baseUrl = workspaceId
	? `/api/workspaces/${workspaceId}/projects/${projectId}/tasks`
	: `/api/projects/${projectId}/tasks`;

    // FETCH TASKS

    const fetchTasks = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const data = await apiRequest(baseUrl);

            setTasks(Array.isArray(data) ? data : []);

        } catch (err) {

            setError(err.message || "Failed to load tasks.");

        } finally {

            setLoading(false);

        }

    }, [baseUrl]);


    useEffect(() => {

        fetchTasks();

    }, [fetchTasks]);


    // FORMAT DATE

    const formatDate = (date) => {

        if (!date) return "Not specified";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    };


    // FORMAT LABELS

    const formatLabel = (value) => {

        if (!value) return "Unknown";

        return value
            .toLowerCase()
            .replaceAll("_", " ")
            .replace(/\b\w/g, char => char.toUpperCase());

    };


    // OPEN CREATE MODAL

    const openCreateModal = () => {

        setEditingTask(null);
        setFormData({ ...INITIAL_FORM });
        setFormError("");
        setShowModal(true);

    };


    // OPEN EDIT MODAL

    const openEditModal = (task) => {

        setEditingTask(task);

        setFormData({
            taskTitle: task.taskTitle || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            startDate: task.startDate || "",
            dueDate: task.dueDate || ""
        });

        setFormError("");
        setShowModal(true);

    };


    // CLOSE MODAL

    const closeModal = () => {

        if (saving) return;

        setShowModal(false);
        setEditingTask(null);
        setFormData({ ...INITIAL_FORM });
        setFormError("");

    };


    // HANDLE INPUT CHANGES

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

    };


    // VALIDATE FORM

    const validateForm = () => {

        if (!formData.taskTitle.trim()) {
            return "Task title is required.";
        }

        if (formData.taskTitle.trim().length > 150) {
            return "Task title cannot exceed 150 characters.";
        }

        if (
            formData.startDate &&
            formData.dueDate &&
            formData.dueDate < formData.startDate
        ) {
            return "Due date cannot be earlier than start date.";
        }

        return "";

    };


    // CREATE / UPDATE TASK

    const handleSubmit = async (event) => {

        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        const isEditing = Boolean(editingTask);

        try {

            setSaving(true);
            setFormError("");
            setError("");

            const payload = {
                ...formData,
                taskTitle: formData.taskTitle.trim(),
                description: formData.description.trim() || null,
                startDate: formData.startDate || null,
                dueDate: formData.dueDate || null
            };

            if (isEditing) {

                await apiRequest(
                    `${baseUrl}/${editingTask.taskId}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload)
                    }
                );

            } else {

                await apiRequest(baseUrl, {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

            }

            setShowModal(false);
            setEditingTask(null);
            setFormData({ ...INITIAL_FORM });

            await fetchTasks();

            showToast(
                isEditing
                    ? "Task updated successfully!"
                    : "Task created successfully!",
                "success"
            );

        } catch (err) {

            setFormError(
                err.message || "Unable to save task. Please try again."
            );

            showToast(
                err.message || "Unable to save task.",
                "error"
            );

        } finally {

            setSaving(false);

        }

    };


    // DELETE TASK

    const handleDelete = async () => {

        if (!taskToDelete) return;

        const task = taskToDelete;

        try {

            setDeletingId(task.taskId);
            setError("");

            await apiRequest(
                `${baseUrl}/${task.taskId}`,
                {
                    method: "DELETE"
                }
            );

            setTasks(previous =>
                previous.filter(
                    item => item.taskId !== task.taskId
                )
            );

            setTaskToDelete(null);

            showToast(
                "Task deleted successfully!",
                "success"
            );

        } catch (err) {

            setError(err.message || "Failed to delete task.");

            showToast(
                err.message || "Failed to delete task.",
                "error"
            );

        } finally {

            setDeletingId(null);

        }

    };


    // FILTER TASKS

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.taskTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "ALL" || task.status === statusFilter;

        const matchesPriority =
            priorityFilter === "ALL" || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;

    });


    // TASK STATISTICS

    const completedCount = tasks.filter(
        task => task.status === "COMPLETED"
    ).length;

    const inProgressCount = tasks.filter(
        task => task.status === "IN_PROGRESS"
    ).length;

    const pendingCount = tasks.filter(
        task => task.status === "TODO"
    ).length;


    return (

        <section className="project-tasks-section">

            {/* SECTION HEADER */}

            <div className="project-tasks-header">

                <div>

                    <span className="workspace-eyebrow">
                        PROJECT WORK
                    </span>

                    <h3>Task Management</h3>

                    <p>
                        Organize and track the work required to complete this project.
                    </p>

                </div>

                <button
                    type="button"
                    className="project-tasks-add-btn"
                    onClick={openCreateModal}
                >

                    <Plus size={17} />

                    Add Task

                </button>

            </div>


            {/* STATISTICS */}

            <div className="project-tasks-stats">

                <div className="project-task-stat">
                    <span>Total Tasks</span>
                    <strong>{tasks.length}</strong>
                </div>

                <div className="project-task-stat">
                    <span>To Do</span>
                    <strong>{pendingCount}</strong>
                </div>

                <div className="project-task-stat">
                    <span>In Progress</span>
                    <strong>{inProgressCount}</strong>
                </div>

                <div className="project-task-stat">
                    <span>Completed</span>
                    <strong>{completedCount}</strong>
                </div>

            </div>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="project-tasks-error">

                    <AlertCircle size={18} />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={fetchTasks}
                    >
                        <RefreshCw size={15} />
                        Retry
                    </button>

                </div>

            )}


            {/* SEARCH AND FILTERS */}

            <div className="project-tasks-toolbar">

                <div className="project-tasks-search">

                    <Search size={17} />

                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={event => setSearchTerm(event.target.value)}
                    />

                </div>

                <select
                    value={statusFilter}
                    onChange={event => setStatusFilter(event.target.value)}
                    aria-label="Filter by status"
                >

                    <option value="ALL">All Statuses</option>

                    {STATUSES.map(status => (

                        <option
                            key={status.value}
                            value={status.value}
                        >
                            {status.label}
                        </option>

                    ))}

                </select>

                <select
                    value={priorityFilter}
                    onChange={event => setPriorityFilter(event.target.value)}
                    aria-label="Filter by priority"
                >

                    <option value="ALL">All Priorities</option>

                    {PRIORITIES.map(priority => (

                        <option
                            key={priority.value}
                            value={priority.value}
                        >
                            {priority.label}
                        </option>

                    ))}

                </select>

            </div>


            {/* TASK LIST */}

            {loading ? (

                <div className="project-tasks-state">

                    <LoaderCircle className="spinner" size={28} />

                    <p>Loading tasks...</p>

                </div>

            ) : !error && filteredTasks.length === 0 ? (

                <div className="project-tasks-empty">

                    <ListTodo size={38} />

                    <h4>
                        {tasks.length === 0
                            ? "No tasks yet"
                            : "No matching tasks"}
                    </h4>

                    <p>
                        {tasks.length === 0
                            ? "Start organizing this project by adding your first task."
                            : "Try changing your search or filters."}
                    </p>

                    {tasks.length === 0 && (

                        <button
                            type="button"
                            className="project-tasks-add-btn"
                            onClick={openCreateModal}
                        >
                            <Plus size={16} />
                            Create First Task
                        </button>

                    )}

                </div>

            ) : (

                <div className="project-tasks-list">

                    {filteredTasks.map(task => (

                        <article
                            className="project-task-card"
                            key={task.taskId}
                        >

                            <div className="project-task-main">

                                <div className="project-task-title-row">

                                    <h4>{task.taskTitle}</h4>

                                    <span
                                        className={`project-task-status ${task.status?.toLowerCase()}`}
                                    >
                                        {formatLabel(task.status)}
                                    </span>

                                </div>

                                <p className="project-task-description">

                                    {task.description ||
                                        "No description provided."}

                                </p>

                                <div className="project-task-meta">

                                    <span
                                        className={`project-task-priority ${task.priority?.toLowerCase()}`}
                                    >

                                        <Flag size={14} />

                                        {PRIORITIES.find((p) => p.value === task.priority)?.label || formatLabel(task.priority)}

                                    </span>

                                    <span>
                                        <CalendarDays size={14} />
                                        Start: {formatDate(task.startDate)}
                                    </span>

                                    <span>
                                        <Clock3 size={14} />
                                        Due: {formatDate(task.dueDate)}
                                    </span>

                                </div>

                            </div>


                            <div className="project-task-actions">

                                <button
                                    type="button"
                                    onClick={() => openEditModal(task)}
                                    aria-label={`Edit ${task.taskTitle}`}
                                    title="Edit task"
                                >
                                    <Pencil size={16} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setTaskToDelete(task)}
                                    disabled={deletingId === task.taskId}
                                    aria-label={`Delete ${task.taskTitle}`}
                                    title="Delete task"
                                >
                                    {deletingId === task.taskId ? (
                                        <LoaderCircle
                                            size={16}
                                            className="spinner"
                                        />
                                    ) : (
                                        <Trash2 size={16} />
                                    )}
                                </button>

                            </div>

                        </article>

                    ))}

                </div>

            )}


            {/* CREATE / EDIT MODAL */}

            {showModal && (

                <div
                    className="project-task-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >

                    <div
                        className="project-task-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-task-modal-title"
                    >

                        <div className="project-task-modal-header">

                            <div>

                                <span className="workspace-eyebrow">
                                    PROJECT TASK
                                </span>

                                <h3 id="project-task-modal-title">

                                    {editingTask
                                        ? "Update Task"
                                        : "Create New Task"}

                                </h3>

                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>

                        </div>


                        <form onSubmit={handleSubmit}>

                            <div className="project-task-form-group">

                                <label htmlFor="taskTitle">
                                    Task Title *
                                </label>

                                <input
                                    id="taskTitle"
                                    name="taskTitle"
                                    type="text"
                                    placeholder="Enter task title"
                                    value={formData.taskTitle}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                    autoFocus
                                />

                            </div>


                            <div className="project-task-form-group">

                                <label htmlFor="description">
                                    Description
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="Describe what needs to be done..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={4}
                                />

                            </div>


                            <div className="project-task-form-row">

                                <div className="project-task-form-group">

                                    <label htmlFor="status">
                                        Status
                                    </label>

                                    <select
                                        id="status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >

                                        {STATUSES.map(status => (

                                            <option
                                                key={status.value}
                                                value={status.value}
                                            >
                                                {status.label}
                                            </option>

                                        ))}

                                    </select>

                                </div>


                                <div className="project-task-form-group">

                                    <label htmlFor="priority">
                                        Priority
                                    </label>

                                    <select
                                        id="priority"
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                    >

                                        {PRIORITIES.map(priority => (

                                            <option
                                                key={priority.value}
                                                value={priority.value}
                                            >
                                                {priority.label}
                                            </option>

                                        ))}

                                    </select>

                                </div>

                            </div>


                            <div className="project-task-form-row">

                                <div className="project-task-form-group">

                                    <label htmlFor="startDate">
                                        Start Date
                                    </label>

                                    <input
                                        id="startDate"
                                        name="startDate"
                                        type="date"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                    />

                                </div>


                                <div className="project-task-form-group">

                                    <label htmlFor="dueDate">
                                        Due Date
                                    </label>

                                    <input
                                        id="dueDate"
                                        name="dueDate"
                                        type="date"
                                        min={formData.startDate || undefined}
                                        value={formData.dueDate}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>


                            {formError && (

                                <div className="project-task-form-error">

                                    <AlertCircle size={16} />

                                    {formError}

                                </div>

                            )}


                            <div className="project-task-modal-actions">

                                <button
                                    type="button"
                                    className="project-task-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="project-task-save-btn"
                                    disabled={saving}
                                >

                                    {saving ? (

                                        <>
                                            <LoaderCircle
                                                size={16}
                                                className="spinner"
                                            />
                                            Saving...
                                        </>

                                    ) : (

                                        editingTask
                                            ? "Update Task"
                                            : "Create Task"

                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* DELETE TASK CONFIRMATION */}

            <ConfirmDialog
                isOpen={Boolean(taskToDelete)}
                title="Delete Task?"
                message={
                    taskToDelete
                        ? `Are you sure you want to delete "${taskToDelete.taskTitle}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete Task"
                onCancel={() => setTaskToDelete(null)}
                onConfirm={handleDelete}
                loading={deletingId !== null}
            />

        </section>

    );

}

export default ProjectTasks;