import {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";
import { useParams } from "react-router-dom";

import {
    Plus,
    Pencil,
    Trash2,
    X,
    ArrowLeft,
    LoaderCircle,
    RefreshCw,
    AlertCircle,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import { apiRequest } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";
import ConfirmDialog from "../components/notifications/ConfirmDialog";

import "./DailyLogs.css";

// Days before today on which a log may be added. Must match ActivityService.BACKDATE_DAYS.
const BACKDATE_DAYS = 15;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toKey = date => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
].join("-");

const fromKey = key => new Date(`${key}T00:00:00`);

const addDays = (key, days) => {
    const date = fromKey(key);
    date.setDate(date.getDate() + days);
    return toKey(date);
};

const shiftMonth = (monthKey, step) => {
    const [year, month] = monthKey.split("-").map(Number);
    return toKey(new Date(year, month - 1 + step, 1)).slice(0, 7);
};

const formatDay = (key, options) =>
    fromKey(key).toLocaleDateString("en-IN", options);

const longDate = key => formatDay(key, {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
});

const monthLabel = monthKey =>
    formatDay(`${monthKey}-01`, { month: "long", year: "numeric" });

function DailyLogs() {
    const { showToast } = useToast();
    // Set inside a Daily Operations workspace, absent on the general page.
    const { workspaceId } = useParams();
    const [workspaces, setWorkspaces] = useState([]);
    // Used to pre-fill the title of new logs inside a workspace.
    const [workspace, setWorkspace] = useState(null);

    const today = toKey(new Date());
    const earliest = addDays(today, -BACKDATE_DAYS);
    const canAddOn = key => key >= earliest && key <= today;

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [viewMonth, setViewMonth] = useState(today.slice(0, 7));

    // Popup state: openDate shows the day's logs, form (when set) shows the editor.
    const [openDate, setOpenDate] = useState(null);
    const [form, setForm] = useState(null);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const [activityToDelete, setActivityToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchActivities = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await apiRequest(workspaceId
                ? `/api/activities?workspaceId=${workspaceId}`
                : "/api/activities");
            const rows = Array.isArray(data) ? data : [];
            // The general page lists only logs that belong to no workspace.
            setActivities(workspaceId ? rows : rows.filter(row => !row.workspaceId));
        } catch (err) {
            setError(err.message || "Unable to load daily logs.");
        } finally {
            setLoading(false);
        }
    }, [workspaceId]);

    useEffect(() => {
        fetchActivities();
    }, [fetchActivities]);

    useEffect(() => {
        apiRequest("/api/workspaces")
            .then(data => {
                const list = data || [];
                setWorkspaces(list.filter(item => item.mode === "DAILY_OPERATIONS"));
                setWorkspace(list.find(item => String(item.workspaceId) === workspaceId) || null);
            })
            .catch(() => setWorkspaces([]));
    }, [workspaceId]);

    // Ignore a name left over from a previously opened workspace.
    const workspaceName = workspaceId && String(workspace?.workspaceId) === workspaceId
        ? workspace.workspaceName
        : "";

    // Covers a form opened before the workspace name has loaded.
    useEffect(() => {
        if (!workspaceName) return;
        setForm(previous => previous && !previous.id && !previous.title
            ? { ...previous, title: workspaceName }
            : previous);
    }, [workspaceName]);

    const moveLog = async (activity, targetId) => {
        try {
            await apiRequest(`/api/activities/${activity.activityId}`, {
                method: "PUT",
                body: JSON.stringify({
                    title: activity.title,
                    description: activity.description,
                    activityDate: activity.activityDate,
                    notes: activity.notes,
                    workspaceId: Number(targetId)
                })
            });
            setActivities(previous =>
                previous.filter(item => item.activityId !== activity.activityId));
            showToast("Log moved to the workspace.", "success");
        } catch (err) {
            showToast(err.message || "Unable to move the log.", "error");
        }
    };

    // Turns the description into numbered or bulleted lines.
    const formatList = numbered => setForm(previous => {
        const lines = previous.description.split("\n")
            .map(line => line.replace(/^\s*([-*•]|\d{1,2}[.)])\s+/, ""));
        return {
            ...previous,
            description: lines.map((line, i) => `${numbered ? `${i + 1}.` : "•"} ${line}`).join("\n")
        };
    });

    // Enter continues the list; Enter on an empty item ends it.
    const continueList = event => {
        const { value, selectionStart, selectionEnd } = event.target;
        if (event.key !== "Enter" || event.shiftKey || selectionStart !== selectionEnd) return;
        const start = value.lastIndexOf("\n", selectionStart - 1) + 1;
        const match = value.slice(start, selectionStart).match(/^(\d{1,2}\.|•) (.*)$/);
        if (!match) return;
        event.preventDefault();
        const marker = match[1] === "•" ? "•" : `${parseInt(match[1], 10) + 1}.`;
        const next = match[2]
            ? `${value.slice(0, selectionStart)}\n${marker} ${value.slice(selectionStart)}`
            : value.slice(0, start) + value.slice(selectionStart);
        const caret = match[2] ? selectionStart + marker.length + 2 : start;
        const field = event.target;
        setForm(previous => ({ ...previous, description: next }));
        requestAnimationFrame(() => field.setSelectionRange(caret, caret));
    };

    const logsByDate = useMemo(() => {
        const groups = {};
        [...activities]
            .sort((a, b) => a.activityId - b.activityId)
            .forEach(activity => {
                (groups[activity.activityDate] ||= []).push(activity);
            });
        return groups;
    }, [activities]);

    // Months reach back to the oldest log, or to the start of the allowed window.
    const firstMonth = [earliest, ...Object.keys(logsByDate)].sort()[0].slice(0, 7);
    const lastMonth = today.slice(0, 7);

    const months = [];
    for (let key = lastMonth; key >= firstMonth; key = shiftMonth(key, -1)) {
        months.push(key);
    }

    const cells = useMemo(() => {
        const first = fromKey(`${viewMonth}-01`);
        const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
        return [
            ...Array(first.getDay()).fill(null),
            ...Array.from({ length }, (_, i) =>
                `${viewMonth}-${String(i + 1).padStart(2, "0")}`)
        ];
    }, [viewMonth]);

    const blankForm = date => ({
        id: null,
        originalDate: null,
        title: workspaceName,
        description: "",
        activityDate: date,
        notes: ""
    });

    const openDay = date => {
        setOpenDate(date);
        setFormError("");
        // An empty, allowed date goes straight to the new-log form.
        setForm(!logsByDate[date] && canAddOn(date) ? blankForm(date) : null);
    };

    const startCreate = date => {
        setOpenDate(date);
        setFormError("");
        setForm(blankForm(date));
    };

    const startEdit = activity => {
        setFormError("");
        setForm({
            id: activity.activityId,
            originalDate: activity.activityDate,
            title: activity.title || "",
            description: activity.description || "",
            activityDate: activity.activityDate,
            notes: activity.notes || ""
        });
    };

    const closePopup = useCallback(() => {
        if (saving) return;
        setOpenDate(null);
        setForm(null);
        setFormError("");
    }, [saving]);

    const cancelForm = () => {
        if (logsByDate[openDate]) {
            setForm(null);
            setFormError("");
        } else {
            closePopup();
        }
    };

    useEffect(() => {
        if (!openDate) return undefined;

        const handleEscape = event => {
            // The delete confirmation handles its own Escape.
            if (event.key === "Escape" && !activityToDelete) closePopup();
        };

        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [openDate, activityToDelete, closePopup]);

    const handleChange = event => {
        const { name, value } = event.target;
        setForm(previous => ({ ...previous, [name]: value }));
    };

    const validateForm = () => {
        if (!form.title.trim()) return "Please enter a title.";
        if (form.title.trim().length > 150) return "Title cannot exceed 150 characters.";
        if (!form.activityDate) return "Please select a date.";

        // An older log may be edited as long as its date is left unchanged.
        if (form.activityDate !== form.originalDate) {
            if (form.activityDate > today) return "Future dates are not allowed.";
            if (form.activityDate < earliest) {
                return `Logs can only be added for today and the previous ${BACKDATE_DAYS} days.`;
            }
        }
        return "";
    };

    const handleSubmit = async event => {
        event.preventDefault();

        const validationError = validateForm();
        if (validationError) {
            setFormError(validationError);
            return;
        }

        const isEditing = form.id !== null;

        try {
            setSaving(true);
            setFormError("");

            const saved = await apiRequest(
                isEditing ? `/api/activities/${form.id}` : "/api/activities",
                {
                    method: isEditing ? "PUT" : "POST",
                    body: JSON.stringify({
                        title: form.title.trim(),
                        description: form.description.trim() || null,
                        activityDate: form.activityDate,
                        notes: form.notes.trim() || null,
                        workspaceId: workspaceId ? Number(workspaceId) : null,
                        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
                    })
                }
            );

            setActivities(previous => [
                ...previous.filter(item => item.activityId !== saved.activityId),
                saved
            ]);
            setViewMonth(saved.activityDate.slice(0, 7));
            setOpenDate(saved.activityDate);
            setForm(null);

            showToast(
                isEditing ? "Daily log updated successfully!" : "Daily log created successfully!",
                "success"
            );
        } catch (err) {
            setFormError(err.message || "Unable to save daily log.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!activityToDelete) return;

        const { activityId } = activityToDelete;

        try {
            setDeletingId(activityId);
            await apiRequest(`/api/activities/${activityId}`, { method: "DELETE" });
            setActivities(previous =>
                previous.filter(item => item.activityId !== activityId));
            setActivityToDelete(null);
            showToast("Daily log deleted successfully!", "success");
        } catch (err) {
            showToast(err.message || "Unable to delete daily log.", "error");
        } finally {
            setDeletingId(null);
        }
    };

    const dayLogs = openDate ? logsByDate[openDate] || [] : [];

    return (
        <section className="daily-logs-page">

            <header className="daily-logs-header">
                <div>
                    <span className="daily-logs-eyebrow">YOUR PERSONAL JOURNAL</span>
                    <h1>Daily Logs</h1>
                    <p>{workspaceId
                        ? "Logs of this workspace. Select a date to read or add."
                        : "Logs that are not linked to a workspace. Select a date to read or add."}</p>
                </div>

                <button
                    type="button"
                    className="daily-logs-add-btn"
                    onClick={() => startCreate(today)}
                    disabled={loading || Boolean(error)}
                >
                    <Plus size={18} />
                    New Daily Log
                </button>
            </header>

            {error && (
                <div className="daily-logs-error" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button type="button" onClick={fetchActivities}>
                        <RefreshCw size={15} />
                        Retry
                    </button>
                </div>
            )}

            {loading ? (

                <div className="daily-logs-state">
                    <LoaderCircle className="spinner" size={30} />
                    <p>Loading your journal...</p>
                </div>

            ) : !error && (

                <div className="daily-logs-calendar">

                    <div className="daily-logs-calendar-bar">
                        <button
                            type="button"
                            onClick={() => setViewMonth(shiftMonth(viewMonth, -1))}
                            disabled={viewMonth <= firstMonth}
                            aria-label="Previous month"
                        >
                            <ChevronLeft size={19} />
                        </button>

                        <select
                            value={viewMonth}
                            onChange={event => setViewMonth(event.target.value)}
                            aria-label="Month"
                        >
                            {months.map(key => (
                                <option key={key} value={key}>{monthLabel(key)}</option>
                            ))}
                        </select>

                        <button
                            type="button"
                            onClick={() => setViewMonth(shiftMonth(viewMonth, 1))}
                            disabled={viewMonth >= lastMonth}
                            aria-label="Next month"
                        >
                            <ChevronRight size={19} />
                        </button>
                    </div>

                    <div className="daily-logs-grid">
                        {WEEKDAYS.map(day => (
                            <span className="daily-logs-weekday" key={day}>{day}</span>
                        ))}

                        {cells.map((date, index) => {
                            if (!date) return <span key={`blank-${index}`} />;

                            const count = logsByDate[date]?.length || 0;

                            return (
                                <button
                                    type="button"
                                    key={date}
                                    className={[
                                        "daily-logs-cell",
                                        count ? "has-logs" : "",
                                        canAddOn(date) ? "open" : "",
                                        date === today ? "today" : ""
                                    ].join(" ").trim()}
                                    disabled={!count && !canAddOn(date)}
                                    onClick={() => openDay(date)}
                                    aria-label={`${longDate(date)}, ${count} ${count === 1 ? "log" : "logs"}`}
                                    aria-current={date === today ? "date" : undefined}
                                >
                                    <span>{Number(date.slice(8))}</span>
                                    {count > 0 && (
                                        <span className="daily-logs-badge">{count}</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <p className="daily-logs-legend">
                        Numbered badges mark dates with logs. You can add logs from{" "}
                        {formatDay(earliest, { day: "numeric", month: "short" })} to today.
                    </p>

                </div>

            )}

            {openDate && (

                <div
                    className="daily-log-modal-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) closePopup();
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
                                    {form
                                        ? form.id !== null ? "EDIT LOG" : "NEW LOG"
                                        : `${dayLogs.length} ${dayLogs.length === 1 ? "LOG" : "LOGS"}`}
                                </span>
                                <h2 id="daily-log-modal-title">{longDate(openDate)}</h2>
                            </div>

                            <button
                                type="button"
                                onClick={closePopup}
                                disabled={saving}
                                aria-label="Close"
                                autoFocus={!form}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {form ? (

                            <form onSubmit={handleSubmit} noValidate>

                                <div className="daily-log-form-group">
                                    <label htmlFor="title">Title <span>*</span></label>
                                    <input
                                        id="title"
                                        name="title"
                                        type="text"
                                        placeholder="Give your entry a title"
                                        value={form.title}
                                        onChange={handleChange}
                                        maxLength={150}
                                        autoFocus
                                    />
                                </div>

                                <div className="daily-log-form-group">
                                    <label htmlFor="activityDate">Date <span>*</span></label>
                                    <input
                                        id="activityDate"
                                        name="activityDate"
                                        type="date"
                                        value={form.activityDate}
                                        onChange={handleChange}
                                        min={form.originalDate && form.originalDate < earliest
                                            ? form.originalDate
                                            : earliest}
                                        max={today}
                                    />
                                </div>

                                <div className="daily-log-form-group">
                                    <label htmlFor="description">Description</label>
                                    <div className="daily-log-list-tools">
                                        <button type="button" onClick={() => formatList(true)}>1. Numbered</button>
                                        <button type="button" onClick={() => formatList(false)}>• Bullets</button>
                                    </div>
                                    <textarea
                                        onKeyDown={continueList}
                                        id="description"
                                        name="description"
                                        placeholder="What did you work on? What did you accomplish?"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={4}
                                    />
                                </div>

                                <div className="daily-log-form-group">
                                    <label htmlFor="notes">Notes</label>
                                    <textarea
                                        id="notes"
                                        name="notes"
                                        placeholder="Record observations, challenges, ideas or learnings..."
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows={4}
                                    />
                                </div>

                                {formError && (
                                    <div className="daily-log-form-error" role="alert">
                                        <AlertCircle size={16} />
                                        <span>{formError}</span>
                                    </div>
                                )}

                                <div className="daily-log-modal-actions">
                                    <button
                                        type="button"
                                        className="daily-log-cancel-btn"
                                        onClick={cancelForm}
                                        disabled={saving}
                                    >
                                        {dayLogs.length > 0 && <ArrowLeft size={16} />}
                                        {dayLogs.length > 0 ? "Back" : "Cancel"}
                                    </button>

                                    <button
                                        type="submit"
                                        className="daily-log-save-btn"
                                        disabled={saving}
                                    >
                                        {saving && <LoaderCircle size={16} className="spinner" />}
                                        {saving
                                            ? "Saving..."
                                            : form.id !== null ? "Save Changes" : "Create Entry"}
                                    </button>
                                </div>

                            </form>

                        ) : (

                            <div className="daily-log-day">

                                {dayLogs.length === 0 && (
                                    <p className="daily-log-day-empty">No logs for this date.</p>
                                )}

                                {dayLogs.map(activity => (
                                    <article className="daily-log-card" key={activity.activityId}>
                                        <div className="daily-log-card-top">
                                            <div className="daily-log-card-heading">
                                                <h3>{activity.title}</h3>
                                                {activity.createdAt && (
                                                    <span className="daily-log-date">
                                                        Added {formatDay(activity.createdAt.slice(0, 10), {
                                                            day: "numeric", month: "short", year: "numeric"
                                                        })}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="daily-log-actions">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(activity)}
                                                    aria-label={`Edit ${activity.title}`}
                                                    title="Edit log"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setActivityToDelete(activity)}
                                                    aria-label={`Delete ${activity.title}`}
                                                    title="Delete log"
                                                >
                                                    <Trash2 size={16} />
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
                                                <strong>Notes</strong>
                                                <p>{activity.notes}</p>
                                            </div>
                                        )}

                                        {!workspaceId && workspaces.length > 0 && (
                                            <select
                                                className="daily-log-move"
                                                value=""
                                                onChange={event => moveLog(activity, event.target.value)}
                                                aria-label={`Move ${activity.title} to a workspace`}
                                            >
                                                <option value="" disabled>Move to workspace...</option>
                                                {workspaces.map(item => (
                                                    <option key={item.workspaceId} value={item.workspaceId}>
                                                        {item.workspaceName}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </article>
                                ))}

                                {canAddOn(openDate) && (
                                    <button
                                        type="button"
                                        className="daily-logs-add-btn"
                                        onClick={() => startCreate(openDate)}
                                    >
                                        <Plus size={17} />
                                        Add another log
                                    </button>
                                )}

                            </div>

                        )}

                    </div>
                </div>

            )}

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

