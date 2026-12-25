import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Plus,
    Search,
    X,
    Trash2,
    Pencil,
    RefreshCw,
    ListTodo,
    FolderKanban,
    CheckCircle2,
    GripVertical,
    CalendarCheck,
} from "lucide-react";

import { apiRequest } from "../api/api";
import "./calendar.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const EVENT_TYPES = [
    { value: "PERSONAL", label: "Personal" },
    { value: "MEETING", label: "Meeting" },
    { value: "INTERVIEW", label: "Interview" },
    { value: "REMINDER", label: "Reminder" },
    { value: "OTHER", label: "Other" },
];

const COLORS = [
    "#2E8B57",
    "#477CA1",
    "#A18439",
    "#9B6BA5",
    "#D4775C",
];

const pad = (value) => String(value).padStart(2, "0");

function dateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDate(value) {
    if (!value) return null;

    const [year, month, day] = value.split("-").map(Number);

    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
}

function parseDateTime(value) {
    if (!value) return null;

    const [date, time = "00:00"] = value.split("T");
    return `${date}T${time.slice(0, 5)}`;
}

function toDateTime(value) {
    if (!value) return null;

    return value.length === 16
        ? `${value}:00`
        : value;
}

function formatDate(date) {
    return date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatShortDate(value) {
    const date = parseDate(value);
    if (!date) return "No date";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
}

function formatTime(value) {
    if (!value) return "";

    const date = new Date(value);
    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
    });
}

function startOfWeek(date) {
    const result = new Date(date);
    const offset = (result.getDay() + 6) % 7;
    result.setDate(result.getDate() - offset);
    result.setHours(0, 0, 0, 0);
    return result;
}

function addDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}

function getMonthGrid(month) {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = addDays(first, -offset);

    return Array.from({ length: 42 }, (_, index) =>
        addDays(start, index)
    );
}

function toLocalInput(date) {
    return `${dateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function createDefaultForm(date = new Date()) {
    const start = new Date(date);
    start.setHours(10, 0, 0, 0);

    const end = new Date(start);
    end.setHours(11, 0, 0, 0);

    return {
        eventTitle: "",
        description: "",
        startDateTime: toLocalInput(start),
        endDateTime: toLocalInput(end),
        allDay: false,
        eventType: "PERSONAL",
        color: COLORS[0],
    };
}

function Calendar() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [personalEvents, setPersonalEvents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
    const [view, setView] = useState("MONTH");

    const [showEventModal, setShowEventModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [form, setForm] = useState(createDefaultForm());

    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({
        events: true,
        tasks: true,
        projects: true,
    });

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [draggedEvent, setDraggedEvent] = useState(null);

    const todayKey = dateKey(new Date());

    const fetchCalendarData = useCallback(async () => {
        try {
            setError("");

            const [taskData, projectData] = await Promise.all([
                apiRequest("/api/tasks"),
                apiRequest("/api/projects"),
            ]);

            setTasks(Array.isArray(taskData) ? taskData : []);
            setProjects(Array.isArray(projectData) ? projectData : []);

            const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 2, 0);

            const startDate = `${dateKey(start)}T00:00:00`;
            const endDate = `${dateKey(end)}T23:59:59`;

            const eventData = await apiRequest(
                `/api/calendar/events?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`
            );

            setPersonalEvents(Array.isArray(eventData) ? eventData : []);
        } catch (err) {
            setError(err.message || "Unable to load calendar data.");
        } finally {
            setLoading(false);
        }
    }, [currentDate]);

    useEffect(() => {
        fetchCalendarData();
    }, [fetchCalendarData]);

    // --------------------------------------------------
    // NORMALIZE ALL CALENDAR ITEMS
    // --------------------------------------------------

    const events = useMemo(() => {
        const personal = personalEvents.map((event) => ({
            id: `event-${event.eventId}`,
            sourceId: event.eventId,
            type: "EVENT",
            title: event.eventTitle,
            description: event.description,
            date: event.startDateTime?.slice(0, 10),
            startDateTime: event.startDateTime,
            endDateTime: event.endDateTime,
            allDay: event.allDay,
            eventType: event.eventType,
            color: event.color || COLORS[0],
            draggable: true,
        }));

        const taskItems = [];

        tasks.forEach((task) => {
            if (task.startDate) {
                taskItems.push({
                    id: `task-start-${task.taskId}`,
                    type: "TASK_START",
                    title: task.taskTitle,
                    date: task.startDate,
                    status: task.status,
                    priority: task.priority,
                    projectName: task.projectName || "Task",
                    draggable: false,
                });
            }

            if (task.dueDate) {
                taskItems.push({
                    id: `task-${task.taskId}`,
                    type: "TASK",
                    title: task.taskTitle,
                    date: task.dueDate,
                    status: task.status,
                    priority: task.priority,
                    projectName: task.projectName || "Task",
                    draggable: false,
                });
            }
        });

        const projectItems = [];

        projects.forEach((project) => {
            if (project.startDate) {
                projectItems.push({
                    id: `project-start-${project.projectId}`,
                    type: "PROJECT_START",
                    title: project.projectName,
                    date: project.startDate,
                    draggable: false,
                });
            }

            if (project.dueDate) {
                projectItems.push({
                    id: `project-due-${project.projectId}`,
                    type: "PROJECT_DUE",
                    title: project.projectName,
                    date: project.dueDate,
                    draggable: false,
                });
            }
        });

        return [...personal, ...taskItems, ...projectItems]
            .filter((event) => event.date);
    }, [personalEvents, tasks, projects]);

    // --------------------------------------------------
    // FILTER AND SEARCH
    // --------------------------------------------------

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            if (event.type === "EVENT" && !filters.events) return false;

            if (
                (event.type === "TASK" || event.type === "TASK_START")
                && !filters.tasks
            ) return false;

            if (
                (event.type === "PROJECT_START" || event.type === "PROJECT_DUE")
                && !filters.projects
            ) return false;

            const query = search.trim().toLowerCase();

            if (!query) return true;

            return (
                event.title?.toLowerCase().includes(query) ||
                event.description?.toLowerCase().includes(query) ||
                event.projectName?.toLowerCase().includes(query)
            );
        });
    }, [events, filters, search]);

    const eventsByDate = useMemo(() => {
        const grouped = {};

        filteredEvents.forEach((event) => {
            if (!grouped[event.date]) grouped[event.date] = [];
            grouped[event.date].push(event);
        });

        return grouped;
    }, [filteredEvents]);

    const selectedEvents = eventsByDate[selectedDate] || [];

    const monthEvents = useMemo(() => {
        const prefix = `${currentDate.getFullYear()}-${pad(currentDate.getMonth() + 1)}`;

        return filteredEvents.filter((event) => event.date.startsWith(prefix));
    }, [filteredEvents, currentDate]);

    const upcomingEvents = useMemo(() => {
        return filteredEvents
            .filter((event) => event.date >= todayKey)
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(0, 8);
    }, [filteredEvents, todayKey]);

    const overdueTasks = useMemo(() => {
        return tasks.filter(
            (task) =>
                task.dueDate &&
                task.dueDate < todayKey &&
                task.status !== "COMPLETED"
        );
    }, [tasks, todayKey]);

    // --------------------------------------------------
    // CALENDAR NAVIGATION
    // --------------------------------------------------

    const navigate = (direction) => {
        setCurrentDate((previous) => {
            const next = new Date(previous);

            if (view === "MONTH") {
                next.setMonth(next.getMonth() + direction);
            } else if (view === "WEEK") {
                next.setDate(next.getDate() + direction * 7);
            } else {
                next.setDate(next.getDate() + direction);
            }

            return next;
        });
    };

    const goToday = () => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(dateKey(today));
    };

    const selectDate = (date) => {
        setSelectedDate(dateKey(date));
        setCurrentDate(date);
    };

    const getVisibleDates = () => {
        if (view === "DAY") return [currentDate];

        if (view === "WEEK") {
            const start = startOfWeek(currentDate);

            return Array.from({ length: 7 }, (_, index) =>
                addDays(start, index)
            );
        }

        return getMonthGrid(currentDate);
    };

    const visibleDates = getVisibleDates();

    const calendarTitle = view === "MONTH"
        ? currentDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
        })
        : view === "WEEK"
            ? `${formatShortDate(dateKey(startOfWeek(currentDate)))} – ${formatShortDate(dateKey(addDays(startOfWeek(currentDate), 6)))}`
            : formatDate(currentDate);

    // --------------------------------------------------
    // EVENT MODAL
    // --------------------------------------------------

    const openCreateModal = (date = parseDate(selectedDate)) => {
        setEditingEvent(null);
        setForm(createDefaultForm(date || new Date()));
        setShowEventModal(true);
    };

    const openEditModal = (event) => {
        if (event.type !== "EVENT") return;

        setEditingEvent(event);

        setForm({
            eventTitle: event.title,
            description: event.description || "",
            startDateTime: parseDateTime(event.startDateTime),
            endDateTime: parseDateTime(event.endDateTime),
            allDay: event.allDay,
            eventType: event.eventType || "PERSONAL",
            color: event.color || COLORS[0],
        });

        setShowEventModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowEventModal(false);
        setEditingEvent(null);
    };

    const updateForm = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const saveEvent = async (e) => {
        e.preventDefault();

        if (!form.eventTitle.trim()) {
            window.alert("Please enter an event title.");
            return;
        }

        if (!form.startDateTime || !form.endDateTime) {
            window.alert("Please select the start and end time.");
            return;
        }

        if (form.endDateTime <= form.startDateTime) {
            window.alert("End time must be after start time.");
            return;
        }

        const payload = {
            ...form,
            eventTitle: form.eventTitle.trim(),
            startDateTime: toDateTime(form.startDateTime),
            endDateTime: toDateTime(form.endDateTime),
        };

        try {
            setSaving(true);

            if (editingEvent) {
                await apiRequest(
                    `/api/calendar/events/${editingEvent.sourceId}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload),
                    }
                );
            } else {
                await apiRequest("/api/calendar/events", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            setShowEventModal(false);
            setEditingEvent(null);

            await fetchCalendarData();
        } catch (err) {
            window.alert(err.message || "Unable to save event.");
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // DELETE EVENT
    // --------------------------------------------------

    const deleteEvent = async () => {
        if (!deleteTarget) return;

        try {
            setSaving(true);

            await apiRequest(
                `/api/calendar/events/${deleteTarget.sourceId}`,
                { method: "DELETE" }
            );

            setDeleteTarget(null);
            await fetchCalendarData();
        } catch (err) {
            window.alert(err.message || "Unable to delete event.");
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // DRAG AND DROP
    // --------------------------------------------------

    const handleDragStart = (event, item) => {
        if (!item.draggable) {
            event.preventDefault();
            return;
        }

        setDraggedEvent(item);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", item.id);
    };

    const handleDrop = async (event, targetDate) => {
        event.preventDefault();

        if (!draggedEvent || draggedEvent.type !== "EVENT") {
            setDraggedEvent(null);
            return;
        }

        const oldStart = new Date(draggedEvent.startDateTime);
        const oldEnd = new Date(draggedEvent.endDateTime);

        const newStart = new Date(oldStart);
        newStart.setFullYear(
            targetDate.getFullYear(),
            targetDate.getMonth(),
            targetDate.getDate()
        );

        const newEnd = new Date(oldEnd);
        newEnd.setFullYear(
            targetDate.getFullYear(),
            targetDate.getMonth(),
            targetDate.getDate()
        );

        if (dateKey(oldStart) === dateKey(targetDate)) {
            setDraggedEvent(null);
            return;
        }

        const payload = {
            eventTitle: draggedEvent.title,
            description: draggedEvent.description,
            startDateTime: `${dateKey(newStart)}T${pad(newStart.getHours())}:${pad(newStart.getMinutes())}:00`,
            endDateTime: `${dateKey(newEnd)}T${pad(newEnd.getHours())}:${pad(newEnd.getMinutes())}:00`,
            allDay: draggedEvent.allDay,
            eventType: draggedEvent.eventType,
            color: draggedEvent.color,
        };

        try {
            await apiRequest(
                `/api/calendar/events/${draggedEvent.sourceId}`,
                {
                    method: "PUT",
                    body: JSON.stringify(payload),
                }
            );

            await fetchCalendarData();
        } catch (err) {
            window.alert(err.message || "Unable to reschedule event.");
        } finally {
            setDraggedEvent(null);
        }
    };

    // --------------------------------------------------
    // EVENT PRESENTATION
    // --------------------------------------------------

    const getEventClass = (event) => {
        switch (event.type) {
            case "EVENT": return "event-personal";
            case "TASK":
            case "TASK_START": return "event-task";
            case "PROJECT_START": return "event-project-start";
            default: return "event-project-due";
        }
    };

    const getEventLabel = (event) => {
        switch (event.type) {
            case "EVENT": return event.eventType || "Personal event";
            case "TASK": return "Task deadline";
            case "TASK_START": return "Task starts";
            case "PROJECT_START": return "Project starts";
            default: return "Project deadline";
        }
    };

    // --------------------------------------------------
    // LOADING / ERROR
    // --------------------------------------------------

    if (loading) {
        return (
            <section className="calendar-page">
                <div className="calendar-loading">
                    <div className="calendar-spinner" />
                    <p>Preparing your calendar...</p>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="calendar-page">
                <div className="calendar-error">
                    <AlertCircle size={32} />
                    <h2>Couldn't load your calendar</h2>
                    <p>{error}</p>

                    <button
                        className="calendar-primary-btn"
                        onClick={() => {
                            setLoading(true);
                            fetchCalendarData();
                        }}
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </section>
        );
    }

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    return (
        <section className="calendar-page">

            <header className="calendar-header">
                <div>
                    <span className="calendar-eyebrow">PLAN YOUR WORK</span>
                    <h1>Calendar</h1>
                    <p>Bring your projects, deadlines and everyday plans together.</p>
                </div>

                <button
                    className="calendar-add-btn"
                    onClick={() => openCreateModal()}
                >
                    <Plus size={17} />
                    Add event
                </button>
            </header>

            {/* SUMMARY */}

            <div className="calendar-summary">

                <div className="calendar-summary-card">
                    <div className="calendar-summary-icon task">
                        <ListTodo size={20} />
                    </div>
                    <div>
                        <span>Task deadlines</span>
                        <strong>{monthEvents.filter(e => e.type === "TASK").length}</strong>
                        <small>This month</small>
                    </div>
                </div>

                <div className="calendar-summary-card">
                    <div className="calendar-summary-icon project">
                        <FolderKanban size={20} />
                    </div>
                    <div>
                        <span>Project milestones</span>
                        <strong>{monthEvents.filter(e => e.type.startsWith("PROJECT")).length}</strong>
                        <small>This month</small>
                    </div>
                </div>

                <div className="calendar-summary-card">
                    <div className="calendar-summary-icon upcoming">
                        <CalendarCheck size={20} />
                    </div>
                    <div>
                        <span>Personal events</span>
                        <strong>{monthEvents.filter(e => e.type === "EVENT").length}</strong>
                        <small>This month</small>
                    </div>
                </div>

                <div className="calendar-summary-card">
                    <div className="calendar-summary-icon overdue">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <span>Overdue tasks</span>
                        <strong>{overdueTasks.length}</strong>
                        <small>Needs attention</small>
                    </div>
                </div>

            </div>

            {/* MAIN LAYOUT */}

            <div className="calendar-layout">

                <main className="calendar-main-card">

                    <div className="calendar-toolbar">

                        <div className="calendar-navigation">
                            <div className="calendar-month-controls">
                                <button onClick={() => navigate(-1)} aria-label="Previous">
                                    <ChevronLeft size={19} />
                                </button>

                                <button onClick={() => navigate(1)} aria-label="Next">
                                    <ChevronRight size={19} />
                                </button>
                            </div>

                            <h2>{calendarTitle}</h2>

                            <button className="calendar-today-btn" onClick={goToday}>
                                Today
                            </button>
                        </div>

                        <div className="calendar-view-switch">
                            {["MONTH", "WEEK", "DAY"].map((item) => (
                                <button
                                    key={item}
                                    className={view === item ? "active" : ""}
                                    onClick={() => setView(item)}
                                >
                                    {item.charAt(0) + item.slice(1).toLowerCase()}
                                </button>
                            ))}
                        </div>

                    </div>

                    <div className="calendar-search">
                        <Search size={17} />
                        <input
                            type="search"
                            placeholder="Search events, tasks or projects..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && (
                            <button onClick={() => setSearch("")} aria-label="Clear search">
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <div className={`calendar-grid calendar-grid-${view.toLowerCase()}`}>

                        {WEEKDAYS.map((day) => (
                            <div className="calendar-weekday" key={day}>
                                {day}
                            </div>
                        ))}

                        {visibleDates.map((date, index) => {
                            const key = dateKey(date);
                            const dayEvents = eventsByDate[key] || [];

                            const isToday = key === todayKey;
                            const isSelected = key === selectedDate;
                            const outsideMonth =
                                date.getMonth() !== currentDate.getMonth();

                            return (
                                <div
                                    key={`${key}-${index}`}
                                    className={[
                                        "calendar-day",
                                        isToday ? "is-today" : "",
                                        isSelected ? "is-selected" : "",
                                        outsideMonth && view === "MONTH" ? "outside-month" : "",
                                    ].join(" ")}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => handleDrop(e, date)}
                                >
                                    <button
                                        className="calendar-day-heading"
                                        onClick={() => selectDate(date)}
                                        onDoubleClick={() => openCreateModal(date)}
                                        title="Select date or double-click to add event"
                                    >
                                        <span>{date.getDate()}</span>
                                        {isToday && <small>Today</small>}
                                    </button>

                                    <div className="calendar-day-events">
                                        {dayEvents.slice(0, view === "MONTH" ? 4 : 20).map((event) => (
                                            <button
                                                key={event.id}
                                                className={`calendar-event ${getEventClass(event)}`}
                                                style={event.type === "EVENT"
                                                    ? { "--event-color": event.color }
                                                    : undefined}
                                                draggable={event.draggable}
                                                onDragStart={(e) => handleDragStart(e, event)}
                                                onDragEnd={() => setDraggedEvent(null)}
                                                onClick={() => {
                                                    selectDate(date);

                                                    if (event.type === "EVENT") {
                                                        openEditModal(event);
                                                    }
                                                }}
                                                title={`${event.title} · ${getEventLabel(event)}`}
                                            >
                                                {event.type === "EVENT" && (
                                                    <GripVertical size={11} className="calendar-drag-icon" />
                                                )}

                                                {event.title}
                                            </button>
                                        ))}

                                        {dayEvents.length > (view === "MONTH" ? 4 : 20) && (
                                            <span className="calendar-more-events">
                                                +{dayEvents.length - 4} more
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        className="calendar-add-day"
                                        onClick={() => openCreateModal(date)}
                                        aria-label={`Add event on ${key}`}
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                            );
                        })}

                    </div>

                    <div className="calendar-legend">
                        <span><i className="legend-event" /> Personal events</span>
                        <span><i className="legend-task" /> Tasks</span>
                        <span><i className="legend-project" /> Project milestones</span>
                    </div>

                    <p className="calendar-drag-hint">
                        <GripVertical size={13} />
                        Drag personal events to another date to reschedule them.
                    </p>

                </main>

                {/* SIDEBAR */}

                <aside className="calendar-sidebar">

                    <div className="calendar-detail-card">

                        <div className="calendar-detail-header">
                            <div>
                                <span className="calendar-eyebrow">YOUR SCHEDULE</span>
                                <h3>
                                    {formatDate(parseDate(selectedDate))}
                                </h3>
                            </div>

                            <button
                                className="calendar-icon-btn"
                                onClick={() => openCreateModal(parseDate(selectedDate))}
                                aria-label="Add event"
                            >
                                <Plus size={18} />
                            </button>
                        </div>

                        <div className="calendar-selected-events">

                            {selectedEvents.length > 0 ? (
                                selectedEvents.map((event) => (
                                    <div className="calendar-selected-event" key={event.id}>

                                        <span className={`calendar-event-indicator ${getEventClass(event)}`} />

                                        <div className="calendar-selected-info">
                                            <strong>{event.title}</strong>
                                            <span>{getEventLabel(event)}</span>

                                            {event.type === "EVENT" && (
                                                <>
                                                    <small>
                                                        {event.allDay
                                                            ? "All day"
                                                            : `${formatTime(event.startDateTime)} – ${formatTime(event.endDateTime)}`}
                                                    </small>

                                                    <div className="calendar-event-actions">
                                                        <button onClick={() => openEditModal(event)}>
                                                            <Pencil size={13} /> Edit
                                                        </button>
                                                        <button
                                                            className="delete"
                                                            onClick={() => setDeleteTarget(event)}
                                                        >
                                                            <Trash2 size={13} /> Delete
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                            {event.projectName && (
                                                <small>{event.projectName}</small>
                                            )}

                                            {event.status && (
                                                <small>Status: {event.status.replace("_", " ")}</small>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="calendar-empty">
                                    <CalendarDays size={27} />
                                    <p>No scheduled items for this date.</p>
                                    <button onClick={() => openCreateModal(parseDate(selectedDate))}>
                                        <Plus size={14} /> Add an event
                                    </button>
                                </div>
                            )}

                        </div>

                    </div>

                    <div className="calendar-detail-card">

                        <div className="calendar-upcoming-heading">
                            <div>
                                <span className="calendar-eyebrow">WHAT'S NEXT</span>
                                <h3>Upcoming</h3>
                            </div>
                            <Clock3 size={19} />
                        </div>

                        <div className="calendar-upcoming-list">
                            {upcomingEvents.length > 0 ? (
                                upcomingEvents.map((event) => (
                                    <button
                                        className="calendar-upcoming-item"
                                        key={event.id}
                                        onClick={() => {
                                            const date = parseDate(event.date);
                                            setCurrentDate(date);
                                            setSelectedDate(event.date);
                                        }}
                                    >
                                        <div className="calendar-upcoming-date">
                                            {formatShortDate(event.date)}
                                        </div>

                                        <div>
                                            <strong>{event.title}</strong>
                                            <span>{getEventLabel(event)}</span>
                                        </div>

                                        <ChevronRight size={15} />
                                    </button>
                                ))
                            ) : (
                                <div className="calendar-empty">
                                    <CheckCircle2 size={25} />
                                    <p>You're all caught up!</p>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* FILTERS */}

                    <div className="calendar-detail-card">

                        <span className="calendar-eyebrow">CALENDAR FILTERS</span>
                        <h3>Show items</h3>

                        <div className="calendar-filter-list">
                            {[
                                { key: "events", label: "Personal events", color: "legend-event" },
                                { key: "tasks", label: "Tasks", color: "legend-task" },
                                { key: "projects", label: "Projects", color: "legend-project" },
                            ].map((item) => (
                                <label key={item.key}>
                                    <input
                                        type="checkbox"
                                        checked={filters[item.key]}
                                        onChange={(e) => setFilters(previous => ({
                                            ...previous,
                                            [item.key]: e.target.checked,
                                        }))}
                                    />
                                    <i className={item.color} />
                                    {item.label}
                                </label>
                            ))}
                        </div>

                    </div>

                </aside>

            </div>

            {/* EVENT MODAL */}

            {showEventModal && (
                <div className="calendar-modal-overlay" onMouseDown={(e) => {
                    if (e.target === e.currentTarget) closeModal();
                }}>
                    <div className="calendar-modal">

                        <div className="calendar-modal-header">
                            <div>
                                <span className="calendar-eyebrow">
                                    {editingEvent ? "UPDATE YOUR SCHEDULE" : "PLAN SOMETHING"}
                                </span>
                                <h2>{editingEvent ? "Edit event" : "Create event"}</h2>
                            </div>

                            <button onClick={closeModal} aria-label="Close">
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={saveEvent}>

                            <label>
                                Event title *
                                <input
                                    type="text"
                                    maxLength={150}
                                    placeholder="e.g. Team meeting"
                                    value={form.eventTitle}
                                    onChange={(e) => updateForm("eventTitle", e.target.value)}
                                    required
                                    autoFocus
                                />
                            </label>

                            <label>
                                Description
                                <textarea
                                    rows={3}
                                    maxLength={1000}
                                    placeholder="Add some details..."
                                    value={form.description}
                                    onChange={(e) => updateForm("description", e.target.value)}
                                />
                            </label>

                            <div className="calendar-form-row">
                                <label>
                                    Start
                                    <input
                                        type="datetime-local"
                                        value={form.startDateTime}
                                        onChange={(e) => updateForm("startDateTime", e.target.value)}
                                        required
                                    />
                                </label>

                                <label>
                                    End
                                    <input
                                        type="datetime-local"
                                        value={form.endDateTime}
                                        onChange={(e) => updateForm("endDateTime", e.target.value)}
                                        required
                                    />
                                </label>
                            </div>

                            <label className="calendar-checkbox">
                                <input
                                    type="checkbox"
                                    checked={form.allDay}
                                    onChange={(e) => updateForm("allDay", e.target.checked)}
                                />
                                All-day event
                            </label>

                            <div className="calendar-form-row">
                                <label>
                                    Event type
                                    <select
                                        value={form.eventType}
                                        onChange={(e) => updateForm("eventType", e.target.value)}
                                    >
                                        {EVENT_TYPES.map(type => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Event color
                                    <div className="calendar-color-picker">
                                        {COLORS.map(color => (
                                            <button
                                                type="button"
                                                key={color}
                                                style={{ background: color }}
                                                className={form.color === color ? "selected" : ""}
                                                onClick={() => updateForm("color", color)}
                                                aria-label={`Select ${color}`}
                                            />
                                        ))}
                                    </div>
                                </label>
                            </div>

                            <div className="calendar-modal-actions">
                                <button
                                    type="button"
                                    className="calendar-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="calendar-primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingEvent ? "Save changes" : "Create event"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION */}

            {deleteTarget && (
                <div className="calendar-modal-overlay">
                    <div className="calendar-confirm-modal">
                        <div className="calendar-delete-icon">
                            <Trash2 size={23} />
                        </div>

                        <h3>Delete this event?</h3>
                        <p>
                            "{deleteTarget.title}" will be permanently deleted.
                            This action cannot be undone.
                        </p>

                        <div className="calendar-modal-actions">
                            <button
                                className="calendar-cancel-btn"
                                onClick={() => setDeleteTarget(null)}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                className="calendar-delete-btn"
                                onClick={deleteEvent}
                                disabled={saving}
                            >
                                {saving ? "Deleting..." : "Delete event"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </section>
    );
}

export default Calendar;