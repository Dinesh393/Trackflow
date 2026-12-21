import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { useOutletContext } from "react-router-dom";

import {
    Plus,
    Search,
    CalendarDays,
    BookOpen,
    Clock3,
    Pencil,
    Trash2,
    X,
    LoaderCircle,
    RefreshCw,
    AlertCircle,
    NotebookPen,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    FileText
} from "lucide-react";

import { apiRequest } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";
import ConfirmDialog from "../components/notifications/ConfirmDialog";

import "./DailyLogs.css";

const getToday = () => {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
};

const INITIAL_FORM = {
    title: "",
    description: "",
    activityDate: getToday(),
    notes: ""
};

function formatDate(date) {
    if (!date) return "Date not specified";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date not specified";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function getMonthKey(date) {
    return date?.slice(0, 7);
}

function getMonthLabel(monthKey) {
    const [year, month] = monthKey.split("-").map(Number);

    return new Date(year, month - 1, 1).toLocaleDateString(
        "en-IN",
        {
            month: "long",
            year: "numeric"
        }
    );
}

function getAvailableMonths(startDate) {
    if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        return [];
    }

    const [startYear, startMonth, startDay] = startDate.split("-").map(Number);

    const today = new Date();

    const start = new Date(startYear, startMonth - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 1);

    if (
        Number.isNaN(start.getTime()) ||
        startYear < 1900 ||
        startMonth < 1 ||
        startMonth > 12 ||
        startDay < 1 ||
        startDay > new Date(startYear, startMonth, 0).getDate() ||
        start > end
    ) {
        return [];
    }

    const months = [];
    const cursor = new Date(start);

    while (cursor <= end) {
        const year = cursor.getFullYear();
        const month = String(cursor.getMonth() + 1).padStart(2, "0");

        const key = `${year}-${month}`;

        months.push({
            key,
            label: getMonthLabel(key),
            shortLabel: cursor.toLocaleDateString("en-IN", {
                month: "short"
            }),
            year
        });

        cursor.setMonth(cursor.getMonth() + 1);
    }

    return months;
}

function DailyLogs() {
    const { user } = useOutletContext() || {};
    const { showToast } = useToast();

    const applicationStartDate = user?.applicationStartDate;

    const availableMonths = useMemo(
        () => getAvailableMonths(applicationStartDate),
        [applicationStartDate]
    );

    const currentMonthKey = getMonthKey(getToday());

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
    const [monthExpanded, setMonthExpanded] = useState(true);

    const [monthPickerOpen, setMonthPickerOpen] = useState(false);
    const monthPickerRef = useRef(null);

    const [searchTerm, setSearchTerm] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const [activityToDelete, setActivityToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // CLOSE MONTH PICKER WHEN CLICKING OUTSIDE

    useEffect(() => {
        const handleOutsideClick = event => {
            if (
                monthPickerRef.current &&
                !monthPickerRef.current.contains(event.target)
            ) {
                setMonthPickerOpen(false);
            }
        };

        const handleEscape = event => {
            if (event.key === "Escape") {
                setMonthPickerOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // FETCH DAILY LOGS

    const fetchActivities = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest("/api/activities");

            setActivities(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load daily logs.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchActivities();
    }, [fetchActivities]);

    // KEEP SELECTED MONTH WITHIN AVAILABLE RANGE

    useEffect(() => {
        if (availableMonths.length === 0) return;

        const selectedMonthExists = availableMonths.some(
            month => month.key === selectedMonth
        );

        if (!selectedMonthExists) {
            setSelectedMonth(currentMonthKey);
        }
    }, [availableMonths, selectedMonth, currentMonthKey]);

    // MONTHLY COUNTS

    const monthlyCounts = useMemo(() => {
        const counts = {};

        activities.forEach(activity => {
            if (!activity.activityDate) return;

            const monthKey = getMonthKey(activity.activityDate);

            counts[monthKey] = (counts[monthKey] || 0) + 1;
        });

        return counts;
    }, [activities]);

    // SELECTED MONTH ACTIVITIES

    const selectedActivities = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return activities
            .filter(activity => {
                if (!activity.activityDate) return false;

                if (getMonthKey(activity.activityDate) !== selectedMonth) {
                    return false;
                }

                if (!search) return true;

                return (
                    activity.title?.toLowerCase().includes(search) ||
                    activity.description?.toLowerCase().includes(search) ||
                    activity.notes?.toLowerCase().includes(search)
                );
            })
            .sort((a, b) =>
                b.activityDate.localeCompare(a.activityDate) ||
                b.activityId - a.activityId
            );
    }, [activities, selectedMonth, searchTerm]);

    // STATISTICS

    const todayCount = activities.filter(
        activity => activity.activityDate === getToday()
    ).length;

    const currentMonthCount = monthlyCounts[currentMonthKey] || 0;

    const recentCount = activities.filter(activity => {
        if (!activity.activityDate) return false;

        const activityDate = new Date(
            `${activity.activityDate}T00:00:00`
        );

        const today = new Date(`${getToday()}T00:00:00`);

        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - 6);

        return activityDate >= weekStart && activityDate <= today;
    }).length;

    // OPEN CREATE MODAL

    const openCreateModal = () => {
        setEditingActivity(null);

        setFormData({
            ...INITIAL_FORM,
            activityDate: getToday()
        });

        setFormError("");
        setShowModal(true);
    };

    // OPEN EDIT MODAL

    const openEditModal = activity => {
        setEditingActivity(activity);

        setFormData({
            title: activity.title || "",
            description: activity.description || "",
            activityDate: activity.activityDate || getToday(),
            notes: activity.notes || ""
        });

        setFormError("");
        setShowModal(true);
    };

    // CLOSE MODAL

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingActivity(null);
        setFormData(INITIAL_FORM);
        setFormError("");
    };

    // HANDLE FORM INPUT

    const handleChange = event => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // VALIDATE FORM

    const validateForm = () => {
        if (!formData.title.trim()) {
            return "Please enter a title.";
        }

        if (formData.title.trim().length > 150) {
            return "Title cannot exceed 150 characters.";
        }

        if (!formData.activityDate) {
            return "Please select a date.";
        }

        if (formData.activityDate > getToday()) {
            return "Future dates are not allowed.";
        }

        if (
            applicationStartDate &&
            formData.activityDate < applicationStartDate
        ) {
            return "The date cannot be before your TrackFlow start date.";
        }

        return "";
    };

    // CREATE / UPDATE DAILY LOG

    const handleSubmit = async event => {
        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        const isEditing = Boolean(editingActivity);

        const payload = {
            title: formData.title.trim(),
            description: formData.description.trim() || null,
            activityDate: formData.activityDate,
            notes: formData.notes.trim() || null
        };

        try {
            setSaving(true);
            setFormError("");

            if (isEditing) {
                await apiRequest(
                    `/api/activities/${editingActivity.activityId}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload)
                    }
                );
            } else {
                await apiRequest("/api/activities", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
            }

            setShowModal(false);
            setEditingActivity(null);
            setFormData(INITIAL_FORM);

            await fetchActivities();

            setSelectedMonth(getMonthKey(payload.activityDate));
            setMonthExpanded(true);

            showToast(
                isEditing
                    ? "Daily log updated successfully!"
                    : "Daily log created successfully!",
                "success"
            );
        } catch (err) {
            setFormError(err.message || "Unable to save daily log.");

            showToast(
                err.message || "Unable to save daily log.",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE DAILY LOG

    const handleDelete = async () => {
        if (!activityToDelete) return;

        const activity = activityToDelete;

        try {
            setDeletingId(activity.activityId);
            setError("");

            await apiRequest(
                `/api/activities/${activity.activityId}`,
                {
                    method: "DELETE"
                }
            );

            setActivities(previous =>
                previous.filter(
                    item => item.activityId !== activity.activityId
                )
            );

            setActivityToDelete(null);

            showToast(
                "Daily log deleted successfully!",
                "success"
            );
        } catch (err) {
            setError(err.message || "Unable to delete daily log.");

            showToast(
                err.message || "Unable to delete daily log.",
                "error"
            );
        } finally {
            setDeletingId(null);
        }
    };

    // NAVIGATE MONTHS

    const navigateMonth = direction => {
        const currentIndex = availableMonths.findIndex(
            month => month.key === selectedMonth
        );

        const nextIndex = currentIndex + direction;

        if (nextIndex < 0 || nextIndex >= availableMonths.length) {
            return;
        }

        setSelectedMonth(availableMonths[nextIndex].key);
        setMonthExpanded(true);
        setSearchTerm("");
    };

    const selectedMonthIndex = availableMonths.findIndex(
        month => month.key === selectedMonth
    );

    const selectedMonthDetails = availableMonths[selectedMonthIndex];

    // RENDER

    return (
        <section className="daily-logs-page">

            {/* PAGE HEADER */}

            <header className="daily-logs-header">
                <div>
                    <span className="daily-logs-eyebrow">
                        YOUR PERSONAL JOURNAL
                    </span>

                    <h1>Daily Logs</h1>

                    <p>
                        A space to capture your progress, thoughts and
                        everyday achievements.
                    </p>
                </div>

                <button
                    type="button"
                    className="daily-logs-add-btn"
                    onClick={openCreateModal}
                    disabled={!applicationStartDate}
                >
                    <Plus size={18} />
                    New Daily Log
                </button>
            </header>

            {/* STATISTICS */}

            <div className="daily-logs-stats">

                <article className="daily-log-stat">
                    <div className="daily-log-stat-icon">
                        <BookOpen size={20} />
                    </div>

                    <div>
                        <span>Total Entries</span>
                        <strong>{activities.length}</strong>
                    </div>
                </article>

                <article className="daily-log-stat">
                    <div className="daily-log-stat-icon">
                        <CalendarDays size={20} />
                    </div>

                    <div>
                        <span>Logged Today</span>
                        <strong>{todayCount}</strong>
                    </div>
                </article>

                <article className="daily-log-stat">
                    <div className="daily-log-stat-icon">
                        <Clock3 size={20} />
                    </div>

                    <div>
                        <span>Last 7 Days</span>
                        <strong>{recentCount}</strong>
                    </div>
                </article>

                <article className="daily-log-stat">
                    <div className="daily-log-stat-icon">
                        <NotebookPen size={20} />
                    </div>

                    <div>
                        <span>This Month</span>
                        <strong>{currentMonthCount}</strong>
                    </div>
                </article>

            </div>

            {/* CUSTOM MONTH PICKER */}

            <section className="daily-logs-month-section compact">

                <div
                    className="daily-logs-month-picker"
                    ref={monthPickerRef}
                >

                    <button
                        type="button"
                        className={`daily-logs-month-trigger ${
                            monthPickerOpen ? "open" : ""
                        }`}
                        onClick={() => setMonthPickerOpen(previous => !previous)}
                        aria-expanded={monthPickerOpen}
                        aria-haspopup="true"
                    >
                        <div className="daily-logs-picker-icon">
                            <CalendarDays size={21} />
                        </div>

                        <div className="daily-logs-picker-info">
                            <span>YOUR JOURNAL TIMELINE</span>

                            <strong>
                                {selectedMonthDetails?.label || "Select a month"}
                            </strong>
                        </div>

                        <div className="daily-logs-picker-count">
                            <strong>
                                {monthlyCounts[selectedMonth] || 0}
                            </strong>
                            <span>Entries</span>
                        </div>

                        <div className={`daily-logs-picker-arrow ${
                            monthPickerOpen ? "rotated" : ""
                        }`}>
                            <ChevronDown size={19} />
                        </div>
                    </button>

                    {monthPickerOpen && (
                        <div className="daily-logs-month-popover">

                            <div className="daily-logs-popover-header">
                                <div>
                                    <strong>Choose a month</strong>
                                    <span>Your TrackFlow journal history</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setMonthPickerOpen(false)}
                                    aria-label="Close month picker"
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            {availableMonths.length > 0 ? (
                                <div className="daily-logs-popover-months">

                                    {availableMonths.map(month => {
                                        const isSelected =
                                            month.key === selectedMonth;

                                        const count =
                                            monthlyCounts[month.key] || 0;

                                        return (
                                            <button
                                                type="button"
                                                key={month.key}
                                                className={`daily-logs-popover-month ${
                                                    isSelected ? "active" : ""
                                                }`}
                                                onClick={() => {
                                                    setSelectedMonth(month.key);
                                                    setMonthExpanded(true);
                                                    setSearchTerm("");
                                                    setMonthPickerOpen(false);
                                                }}
                                                aria-pressed={isSelected}
                                            >
                                                <span className="daily-logs-popover-month-name">
                                                    {month.shortLabel}
                                                    <small>{month.year}</small>
                                                </span>

                                                <span className="daily-logs-popover-count">
                                                    {count}
                                                </span>

                                                {isSelected && (
                                                    <span className="daily-logs-month-selected">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}

                                </div>
                            ) : (
                                <p className="daily-logs-popover-empty">
                                    No available months.
                                </p>
                            )}

                            <div className="daily-logs-popover-footer">
                                <CalendarDays size={14} />
                                <span>
                                    {availableMonths.length} available months
                                </span>
                            </div>

                        </div>
                    )}

                </div>

                {!applicationStartDate && (
                    <div className="daily-logs-setup-warning">
                        <AlertCircle size={18} />
                        <span>
                            Application start date unavailable.
                            Please sign in again after verifying your account details.
                        </span>
                    </div>
                )}

            </section>

            {/* SEARCH */}

            <div className="daily-logs-toolbar">
                <div className="daily-logs-search">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder={`Search ${selectedMonthDetails?.label || "entries"}...`}
                        value={searchTerm}
                        onChange={event => setSearchTerm(event.target.value)}
                    />

                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            aria-label="Clear search"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <span className="daily-logs-search-hint">
                    Search title, description or notes
                </span>
            </div>

            {/* ERROR */}

            {error && (
                <div className="daily-logs-error">
                    <AlertCircle size={18} />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={fetchActivities}
                    >
                        <RefreshCw size={15} />
                        Retry
                    </button>
                </div>
            )}

            {/* DAILY LOGS */}

            {loading ? (

                <div className="daily-logs-state">
                    <LoaderCircle className="spinner" size={30} />
                    <p>Loading your journal...</p>
                </div>

            ) : !error && availableMonths.length > 0 ? (

                <section className="daily-logs-history">

                    <div className="daily-logs-history-heading">

                        <div>
                            <span className="daily-logs-eyebrow">
                                JOURNAL ENTRIES
                            </span>

                            <h2>{selectedMonthDetails?.label}</h2>
                        </div>

                        <div className="daily-logs-month-navigation">

                            <button
                                type="button"
                                onClick={() => navigateMonth(-1)}
                                disabled={selectedMonthIndex <= 0}
                                aria-label="Previous month"
                            >
                                <ChevronLeft size={19} />
                            </button>

                            <button
                                type="button"
                                onClick={() => navigateMonth(1)}
                                disabled={
                                    selectedMonthIndex === availableMonths.length - 1
                                }
                                aria-label="Next month"
                            >
                                <ChevronRight size={19} />
                            </button>

                        </div>

                    </div>

                    <div className="daily-logs-month-group">

                        <button
                            type="button"
                            className="daily-logs-month-group-header"
                            onClick={() => setMonthExpanded(previous => !previous)}
                            aria-expanded={monthExpanded}
                        >
                            <div className="daily-logs-group-title">
                                <div className="daily-logs-group-icon">
                                    <CalendarDays size={19} />
                                </div>

                                <div>
                                    <strong>{selectedMonthDetails?.label}</strong>

                                    <span>
                                        {selectedActivities.length}{" "}
                                        {selectedActivities.length === 1
                                            ? "entry"
                                            : "entries"}
                                    </span>
                                </div>
                            </div>

                            <ChevronDown
                                size={20}
                                className={`daily-logs-group-chevron ${
                                    monthExpanded ? "expanded" : ""
                                }`}
                            />
                        </button>

                        {monthExpanded && (

                            <div className="daily-logs-month-content">

                                {selectedActivities.length > 0 ? (

                                    <div className="daily-logs-list">

                                        {selectedActivities.map(activity => (

                                            <article
                                                className="daily-log-card"
                                                key={activity.activityId}
                                            >

                                                <div className="daily-log-date-marker">
                                                    <CalendarDays size={18} />
                                                </div>

                                                <div className="daily-log-content">

                                                    <div className="daily-log-card-top">

                                                        <div className="daily-log-card-heading">
                                                            <h3>{activity.title}</h3>

                                                            <span className="daily-log-date">
                                                                {formatDate(activity.activityDate)}
                                                            </span>
                                                        </div>

                                                        <div className="daily-log-actions">

                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(activity)}
                                                                aria-label={`Edit ${activity.title}`}
                                                                title="Edit log"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => setActivityToDelete(activity)}
                                                                disabled={deletingId === activity.activityId}
                                                                aria-label={`Delete ${activity.title}`}
                                                                title="Delete log"
                                                            >
                                                                {deletingId === activity.activityId ? (
                                                                    <LoaderCircle
                                                                        size={16}
                                                                        className="spinner"
                                                                    />
                                                                ) : (
                                                                    <Trash2 size={16} />
                                                                )}
                                                            </button>

                                                        </div>

                                                    </div>

                                                    {activity.description && (
                                                        <p className="daily-log-description">
                                                            {activity.description}
                                                        </p>
                                                    )}

                                                    {activity.notes && (
                                                        <div className="daily-log-notes">
                                                            <div className="daily-log-notes-heading">
                                                                <FileText size={15} />
                                                                <strong>Notes</strong>
                                                            </div>

                                                            <p>{activity.notes}</p>
                                                        </div>
                                                    )}

                                                </div>

                                            </article>

                                        ))}

                                    </div>

                                ) : (

                                    <div className="daily-logs-empty">
                                        <div className="daily-logs-empty-icon">
                                            <NotebookPen size={32} />
                                        </div>

                                        <h3>
                                            {searchTerm
                                                ? "No matching entries"
                                                : "A fresh page awaits"}
                                        </h3>

                                        <p>
                                            {searchTerm
                                                ? "Try a different search term."
                                                : "You haven't added any logs for this month yet."}
                                        </p>

                                        {!searchTerm && (
                                            <button
                                                type="button"
                                                className="daily-logs-add-btn"
                                                onClick={openCreateModal}
                                            >
                                                <Plus size={17} />
                                                Add an Entry
                                            </button>
                                        )}

                                    </div>

                                )}

                            </div>

                        )}

                    </div>

                </section>

            ) : null}

            {/* CREATE / EDIT MODAL */}

            {showModal && (

                <div
                    className="daily-log-modal-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >

                    <div
                        className="daily-log-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="daily-log-modal-title"
                    >

                        <div className="daily-log-modal-header">

                            <div>
                                <span className="daily-logs-eyebrow">
                                    YOUR PERSONAL JOURNAL
                                </span>

                                <h2 id="daily-log-modal-title">
                                    {editingActivity
                                        ? "Edit Daily Log"
                                        : "New Daily Log"}
                                </h2>

                                <p>
                                    Capture what happened and what you learned.
                                </p>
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

                            <div className="daily-log-form-group">
                                <label htmlFor="title">
                                    Title <span>*</span>
                                </label>

                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    placeholder="Give your entry a title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                    autoFocus
                                />
                            </div>

                            <div className="daily-log-form-group">
                                <label htmlFor="activityDate">
                                    Date <span>*</span>
                                </label>

                                <input
                                    id="activityDate"
                                    name="activityDate"
                                    type="date"
                                    value={formData.activityDate}
                                    onChange={handleChange}
                                    min={applicationStartDate}
                                    max={getToday()}
                                    required
                                />
                            </div>

                            <div className="daily-log-form-group">
                                <label htmlFor="description">
                                    Description
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="What did you work on? What did you accomplish?"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={4}
                                />
                            </div>

                            <div className="daily-log-form-group">
                                <label htmlFor="notes">
                                    Notes
                                </label>

                                <textarea
                                    id="notes"
                                    name="notes"
                                    placeholder="Record observations, challenges, ideas or learnings..."
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows={4}
                                />
                            </div>

                            {formError && (
                                <div className="daily-log-form-error">
                                    <AlertCircle size={16} />
                                    <span>{formError}</span>
                                </div>
                            )}

                            <div className="daily-log-modal-actions">

                                <button
                                    type="button"
                                    className="daily-log-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="daily-log-save-btn"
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
                                        editingActivity
                                            ? "Save Changes"
                                            : "Create Entry"
                                    )}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* DELETE CONFIRMATION */}

            <ConfirmDialog
                isOpen={Boolean(activityToDelete)}
                title="Delete Daily Log?"
                message={
                    activityToDelete
                        ? `Are you sure you want to delete "${activityToDelete.title}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete Log"
                onCancel={() => setActivityToDelete(null)}
                onConfirm={handleDelete}
                loading={deletingId !== null}
            />

        </section>
    );
}

export default DailyLogs;
