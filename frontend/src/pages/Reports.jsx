import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import {
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    FileText,
    Flame,
    LoaderCircle,
    NotebookPen,
    Sparkles,
    TrendingUp,
    Award,
    BookOpen,
    Download,
    CalendarCheck,
    Clock3,
    Activity,
    RotateCcw,
    FolderKanban,
    ListTodo,
    FileSpreadsheet,
} from "lucide-react";

import { apiRequest, apiRequestBlob } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";

import "./Reports.css";

const DEFAULT_PROMPTS = {
    MONTHLY_WORKSPACE_REPORT:
        "Keep the summary, observations and conclusion short and formal.",

    DAILY_LOG:
        "Create a professional monthly work report. Include an executive summary, key accomplishments, completed activities, learning outcomes, productivity insights, and areas for improvement. Use clear headings and concise bullet points.",
    WORKFLOW:
        "Analyze my daily work patterns. Identify consistency, productivity trends, recurring activities, learning patterns, and areas where my workflow can improve. Use clear headings and concise recommendations.",
    PROJECT:
        "Create a professional project report covering the project overview, objectives, progress, accomplishments, challenges, and recommendations. Use only the selected project's information.",
    TASK:
        "Create a focused task report describing the selected task, its current status, priority, timeline, and relevant details. Use only the selected task's information.",
};

const REPORT_PROMPTS = {
    Corporate:
        "Create a formal corporate report with an executive summary, major achievements, responsibilities, challenges, and recommendations.",
    Technical:
        "Create a detailed technical report. Highlight technical work, implementation progress, technologies, problems solved, and technical learning.",
    Productivity:
        "Create a concise productivity report focusing on completed work, consistency, achievements, and areas for improvement.",
};

const REPORT_TYPES = [
    {
        value: "MONTHLY_WORKSPACE_REPORT",
        label: "Monthly Workspace Report",
        description: "One PDF for your Daily Operations workspaces.",
        icon: CalendarCheck,
    },

    {
        value: "DAILY_LOG",
        label: "Daily Logs Report",
        description: "Generate a report from your daily work entries.",
        icon: NotebookPen,
    },
    {
        value: "WORKFLOW",
        label: "Workflow Report",
        description: "Analyze your work patterns and consistency.",
        icon: TrendingUp,
    },
    {
        value: "PROJECT",
        label: "Project Report",
        description: "Generate a report for one selected project.",
        icon: FolderKanban,
    },
    {
        value: "TASK",
        label: "Task Report",
        description: "Generate a report for one selected task.",
        icon: ListTodo,
    },
];

function getToday() {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function parseLocalDate(value) {
    if (!value) return null;

    const [year, month, day] = value.split("-").map(Number);

    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
}

function getMonthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonth(date) {
    return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });
}

function formatDate(value) {
    const date = parseLocalDate(value);

    if (!date) return "Date unavailable";

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getAvailableMonths(startDate) {
    const start = parseLocalDate(startDate);
    // Logs can be back-dated 15 days before the start date.
    start?.setDate(start.getDate() - 15);
    const today = getToday();

    if (!start || start > today) return [];

    const months = [];
    const current = new Date(start.getFullYear(), start.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 1);

    while (current <= end) {
        months.push(new Date(current));
        current.setMonth(current.getMonth() + 1);
    }

    return months;
}

function getWeek(dateString) {
    const date = parseLocalDate(dateString);
    return date ? Math.ceil(date.getDate() / 7) : 0;
}

function Reports() {
    const { user } = useOutletContext() || {};
    const { showToast } = useToast();

    const [activities, setActivities] = useState([]);
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [monthPickerOpen, setMonthPickerOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);

    const [reportType, setReportType] = useState(() =>
        new URLSearchParams(window.location.search).get("workspace")
            ? "MONTHLY_WORKSPACE_REPORT" : "DAILY_LOG");
    const [searchParams] = useSearchParams();
    const [opsWorkspaces, setOpsWorkspaces] = useState([]);
    const [selectedWorkspaces, setSelectedWorkspaces] = useState(() =>
        searchParams.get("workspace") ? [Number(searchParams.get("workspace"))] : []);
    const [selectedProjectId, setSelectedProjectId] = useState("");
    const [selectedTaskId, setSelectedTaskId] = useState("");

    const [reportPrompt, setReportPrompt] = useState(
        DEFAULT_PROMPTS[reportType]
    );

    // PDF look chosen with the controls; overrides anything in the instructions.
    const [useColors, setUseColors] = useState(false);
    const [colors, setColors] = useState({ header: "#1f4e3c", row: "#ffffff", stripe: "#eef4ef" });
    const [striped, setStriped] = useState(false);
    const [orientation, setOrientation] = useState("");
    const [fontFamily, setFontFamily] = useState("");
    const [pageNumbers, setPageNumbers] = useState(false);

    const [generatingPDF, setGeneratingPDF] = useState(false);
    const [exportingExcel, setExportingExcel] = useState(false);

    const [pdfUrl, setPdfUrl] = useState(null);
    const [generatedLabel, setGeneratedLabel] = useState("");

    const monthPickerRef = useRef(null);
    const pdfUrlRef = useRef(null);
    const reportRequestIdRef = useRef(0);

    const [selectedMonth, setSelectedMonth] = useState("");

    const availableMonths = useMemo(
        () => getAvailableMonths(user?.applicationStartDate),
        [user?.applicationStartDate]
    );

    useEffect(() => {
        if (!availableMonths.length) {
            setSelectedMonth("");
            return;
        }

        const currentMonth = getMonthKey(getToday());

        setSelectedMonth((previous) => {
            if (availableMonths.some((month) => getMonthKey(month) === previous)) {
                return previous;
            }

            return currentMonth;
        });
    }, [availableMonths]);

    useEffect(() => {
        apiRequest("/api/workspaces")
            .then(data => setOpsWorkspaces(
                (data || []).filter(item => item.mode === "DAILY_OPERATIONS")))
            .catch(error => showToast(error.message || "Unable to load workspaces.", "error"));
    }, [showToast]);

    function toggleWorkspace(id) {
        clearGeneratedPDF();
        setSelectedWorkspaces(previous => previous.includes(id)
            ? previous.filter(item => item !== id)
            : [...previous, id]);
    }

    // Load report sources.
    useEffect(() => {
        let active = true;

        async function loadReportData() {
            setLoading(true);

            try {
                const [activityResponse, projectResponse, taskResponse] =
                    await Promise.all([
                        apiRequest("/api/activities"),
                        apiRequest("/api/projects"),
                        apiRequest("/api/tasks"),
                    ]);

                if (!active) return;

                // Workspace logs are used only by the Monthly Workspace Report.
                setActivities(Array.isArray(activityResponse)
                    ? activityResponse.filter((activity) => !activity.workspaceId)
                    : []);
                setProjects(Array.isArray(projectResponse) ? projectResponse : []);
                setTasks(Array.isArray(taskResponse) ? taskResponse : []);
            } catch (error) {
                console.error("Failed to load report data:", error);

                if (active) {
                    showToast(
                        error.message || "Unable to load report data.",
                        "error"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadReportData();

        return () => {
            active = false;
        };
    }, [showToast]);

    // Close month picker on outside click or Escape.
    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                monthPickerRef.current &&
                !monthPickerRef.current.contains(event.target)
            ) {
                setMonthPickerOpen(false);
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                setMonthPickerOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // Revoke generated PDF URL on unmount.
    useEffect(() => {
        return () => {
            if (pdfUrlRef.current) {
                URL.revokeObjectURL(pdfUrlRef.current);
            }
        };
    }, []);

    function clearGeneratedPDF() {
        reportRequestIdRef.current++;

        setGeneratingPDF(false);
        setPdfUrl(null);
        setGeneratedLabel("");

        if (pdfUrlRef.current) {
            URL.revokeObjectURL(pdfUrlRef.current);
            pdfUrlRef.current = null;
        }
    }

    function selectMonth(monthKey) {
        clearGeneratedPDF();
        setSelectedMonth(monthKey);
        setMonthPickerOpen(false);
    }

    function changeMonth(direction) {
        const index = availableMonths.findIndex(
            (month) => getMonthKey(month) === selectedMonth
        );

        const next = availableMonths[index + direction];

        if (next) selectMonth(getMonthKey(next));
    }

    function handleReportTypeChange(event) {
        const nextType = event.target.value;

        clearGeneratedPDF();
        setReportType(nextType);
        setReportPrompt(DEFAULT_PROMPTS[nextType]);
        setSelectedProjectId("");
        setSelectedTaskId("");
    }

    function handleProjectChange(event) {
        clearGeneratedPDF();
        setSelectedProjectId(event.target.value);
    }

    function handleTaskChange(event) {
        clearGeneratedPDF();
        setSelectedTaskId(event.target.value);
    }

    const selectedMonthDate = useMemo(
        () =>
            availableMonths.find(
                (month) => getMonthKey(month) === selectedMonth
            ) || null,
        [availableMonths, selectedMonth]
    );

    const monthlyActivities = useMemo(
        () =>
            activities
                .filter(
                    (activity) =>
                        activity.activityDate?.slice(0, 7) === selectedMonth
                )
                .sort((a, b) =>
                    (b.activityDate || "").localeCompare(a.activityDate || "")
                ),
        [activities, selectedMonth]
    );

    const selectedProject = useMemo(
        () =>
            projects.find(
                (project) =>
                    String(project.projectId) === String(selectedProjectId)
            ) || null,
        [projects, selectedProjectId]
    );

    const selectedTask = useMemo(
        () =>
            tasks.find(
                (task) =>
                    String(task.taskId) === String(selectedTaskId)
            ) || null,
        [tasks, selectedTaskId]
    );

    const stats = useMemo(() => {
        const activeDays = new Set(
            monthlyActivities.map((activity) => activity.activityDate)
        );

        const dailyCounts = {};

        monthlyActivities.forEach((activity) => {
            dailyCounts[activity.activityDate] =
                (dailyCounts[activity.activityDate] || 0) + 1;
        });

        const busiestDay = Object.entries(dailyCounts).sort(
            (a, b) => b[1] - a[1]
        )[0];

        const date = selectedMonthDate || getToday();

        const daysInMonth = new Date(
            date.getFullYear(),
            date.getMonth() + 1,
            0
        ).getDate();

        const today = getToday();

        const elapsedDays =
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth()
                ? today.getDate()
                : daysInMonth;

        return {
            entries: monthlyActivities.length,
            activeDays: activeDays.size,
            busiestDay: busiestDay?.[0] || null,
            consistency: elapsedDays
                ? Math.round((activeDays.size / elapsedDays) * 100)
                : 0,
        };
    }, [monthlyActivities, selectedMonthDate]);

    const insights = useMemo(() => {
        const dailyCounts = {};
        const weeklyCounts = {};

        monthlyActivities.forEach((activity) => {
            dailyCounts[activity.activityDate] =
                (dailyCounts[activity.activityDate] || 0) + 1;

            const week = getWeek(activity.activityDate);

            weeklyCounts[week] = (weeklyCounts[week] || 0) + 1;
        });

        const weeklyData = Object.entries(weeklyCounts)
            .map(([week, count]) => ({
                week: Number(week),
                count,
            }))
            .sort((a, b) => a.week - b.week);

        const busiestWeek = [...weeklyData].sort(
            (a, b) => b.count - a.count
        )[0];

        const mostActiveDay = Object.entries(dailyCounts).sort(
            (a, b) => b[1] - a[1]
        )[0];

        const highlights = monthlyActivities
            .filter((activity) => activity.title || activity.description)
            .slice(0, 2);

        const accomplishments = monthlyActivities
            .filter((activity) =>
                /\b(completed|finished|built|created|implemented|developed|delivered|solved|fixed|launched|deployed|submitted|achieved|designed|integrated|successfully)\b/i.test(
                    `${activity.title || ""} ${activity.description || ""}`
                )
            )
            .slice(0, 3);

        const learnings = monthlyActivities
            .filter((activity) => activity.notes?.trim())
            .slice(0, 3);

        return {
            weeklyData,
            busiestWeek,
            mostActiveDay,
            highlights,
            accomplishments,
            learnings,
            average:
                stats.activeDays > 0
                    ? (stats.entries / stats.activeDays).toFixed(1)
                    : "0",
        };
    }, [monthlyActivities, stats]);

    const groupedActivities = useMemo(() => {
        const groups = {};

        monthlyActivities.forEach((activity) => {
            if (!groups[activity.activityDate]) {
                groups[activity.activityDate] = [];
            }

            groups[activity.activityDate].push(activity);
        });

        return Object.entries(groups).sort((a, b) =>
            b[0].localeCompare(a[0])
        );
    }, [monthlyActivities]);

    const reflection = useMemo(() => {
        if (!stats.entries) {
            return "No activities recorded this month yet. Start documenting your work and learning to build your monthly progress report.";
        }

        return `You recorded ${stats.entries} ${
            stats.entries === 1 ? "entry" : "entries"
        } across ${stats.activeDays} active ${
            stats.activeDays === 1 ? "day" : "days"
        } in ${
            selectedMonthDate ? formatMonth(selectedMonthDate) : "this month"
        }. ${stats.consistency}% of the elapsed days included activity.`;
    }, [stats, selectedMonthDate]);

    const currentIndex = availableMonths.findIndex(
        (month) => getMonthKey(month) === selectedMonth
    );

    const isMonthlyReport =
        reportType === "DAILY_LOG" || reportType === "WORKFLOW";

    const isWorkspaceReport = reportType === "MONTHLY_WORKSPACE_REPORT";

    const reportTypeInfo = REPORT_TYPES.find(
        (item) => item.value === reportType
    );

    const reportSourceReady =
        isWorkspaceReport
            ? Boolean(selectedMonth && selectedWorkspaces.length)
            : reportType === "DAILY_LOG"
            ? Boolean(selectedMonth && monthlyActivities.length)
            : reportType === "WORKFLOW"
              ? Boolean(selectedMonth && monthlyActivities.length)
              : reportType === "PROJECT"
                ? Boolean(selectedProjectId && selectedProject)
                : Boolean(selectedTaskId && selectedTask);

    const showGeneratedPreview = Boolean(pdfUrl);

    // ==========================================
    // EXCEL EXPORT
    // ==========================================

    async function exportExcel() {
        if (!reportSourceReady) {
            showToast("Choose the report data first.", "error");
            return;
        }

        const params = new URLSearchParams({ type: reportType });
        if (isMonthlyReport || isWorkspaceReport) params.set("month", selectedMonth);
        if (isWorkspaceReport) params.set("workspaceIds", selectedWorkspaces.join(","));
        if (reportType === "PROJECT") params.set("projectId", selectedProjectId);
        if (reportType === "TASK") params.set("taskId", selectedTaskId);

        try {
            setExportingExcel(true);

            const excelBlob = await apiRequestBlob(
                `/api/reports/excel?${params}`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    },
                }
            );

            if (!excelBlob || excelBlob.size === 0) {
                throw new Error("The generated Excel file is empty.");
            }

            const url = URL.createObjectURL(excelBlob);
            const link = document.createElement("a");

            link.href = url;
            link.download = `TrackFlow-${reportType.toLowerCase().replaceAll("_", "-")}${isMonthlyReport || isWorkspaceReport ? `-${selectedMonth}` : ""}.xlsx`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);

            showToast("Excel report downloaded successfully!", "success");
        } catch (error) {
            console.error("Excel export failed:", error);

            showToast(
                error.message || "Unable to export Excel report.",
                "error"
            );
        } finally {
            setExportingExcel(false);
        }
    }

    // ==========================================
    // AI PDF GENERATION
    // ==========================================

    async function generateAIReport() {
        if (!reportPrompt.trim()) {
            showToast("Please enter report instructions.", "error");
            return;
        }

        if (isWorkspaceReport && !selectedWorkspaces.length) {
            showToast("Please select at least one workspace.", "error");
            return;
        }

        if (reportType === "DAILY_LOG" && !monthlyActivities.length) {
            showToast("No daily logs available for this month.", "error");
            return;
        }

        if (reportType === "WORKFLOW" && !monthlyActivities.length) {
            showToast("No daily logs available for workflow analysis.", "error");
            return;
        }

        if (reportType === "PROJECT" && !selectedProjectId) {
            showToast("Please select a project.", "error");
            return;
        }

        if (reportType === "TASK" && !selectedTaskId) {
            showToast("Please select a task.", "error");
            return;
        }

        const payload = {
            reportType,
            prompt: reportPrompt.trim(),
                style: {
                    ...(useColors ? {
                        tableHeaderColor: colors.header,
                        rowColor: colors.row,
                        alternateRowColor: striped ? colors.stripe : null,
                    } : {}),
                    orientation: orientation || null,
                    fontFamily: fontFamily || null,
                    showPageNumbers: pageNumbers || null,
                },
        };

        let label = "";

        if (isWorkspaceReport) {
            payload.month = selectedMonth;
            payload.workspaceIds = selectedWorkspaces;
            label = `${reportTypeInfo.label} - ${formatMonth(selectedMonthDate)}`;
        } else if (reportType === "DAILY_LOG" || reportType === "WORKFLOW") {
            payload.month = selectedMonth;
            label = `${reportTypeInfo.label} - ${formatMonth(selectedMonthDate)}`;
        } else if (reportType === "PROJECT") {
            payload.projectId = Number(selectedProjectId);
            label = selectedProject.projectName;
        } else {
            payload.taskId = Number(selectedTaskId);
            label = selectedTask.taskTitle;
        }

        const requestId = ++reportRequestIdRef.current;

        try {
            setGeneratingPDF(true);

            const pdfBlob = await apiRequestBlob(
                "/api/reports/preview",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/pdf, application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (!pdfBlob || pdfBlob.size === 0) {
                throw new Error("The generated PDF is empty.");
            }

            if (requestId !== reportRequestIdRef.current) return;

            if (pdfUrlRef.current) {
                URL.revokeObjectURL(pdfUrlRef.current);
            }

            const newUrl = URL.createObjectURL(pdfBlob);

            pdfUrlRef.current = newUrl;

            setPdfUrl(newUrl);
            setGeneratedLabel(label);

            showToast("AI report generated successfully!", "success");
        } catch (error) {
            if (requestId === reportRequestIdRef.current) {
                console.error("AI report generation failed:", error);

                showToast(
                    error.message || "Unable to generate AI report.",
                    "error"
                );
            }
        } finally {
            if (requestId === reportRequestIdRef.current) {
                setGeneratingPDF(false);
            }
        }
    }

    function downloadAIReport() {
        if (!pdfUrl) return;

        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = `TrackFlow-${reportType}-${generatedLabel
            .replace(/[^a-z0-9]+/gi, "-")
            .replace(/^-|-$/g, "")}.pdf`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast("PDF download started.", "success");
    }

    function exportPDF() {
        if (!monthlyActivities.length) {
            showToast("No activities available to export.", "error");
            return;
        }

        window.print();
    }

    if (!user?.applicationStartDate) {
        return (
            <div className="reports-page">
                <div className="reports-loading">
                    <LoaderCircle className="reports-spinner" size={25} />
                    Preparing your reports...
                </div>
            </div>
        );
    }

    return (
        <div className="reports-page">
            <header className="reports-header">
                <div>
                    <span className="reports-eyebrow">
                        <Sparkles size={14} />
                        YOUR PROGRESS
                    </span>

                    <h1>Report Studio</h1>

                    <p>
                        Create focused reports from your TrackFlow work data.
                    </p>
                </div>

                    <div className="reports-header-actions">
                        <button
                            className="reports-excel-button"
                            onClick={exportExcel}
                            disabled={
                                loading ||
                                exportingExcel ||
                                !reportSourceReady
                            }
                            type="button"
                        >
                            {exportingExcel ? (
                                <LoaderCircle
                                    className="reports-spinner"
                                    size={16}
                                />
                            ) : (
                                <FileSpreadsheet size={16} />
                            )}
                            {exportingExcel ? "Exporting..." : "Export Excel"}
                        </button>

                        {isMonthlyReport && (
                        <button
                            className="reports-export-button"
                            onClick={exportPDF}
                            disabled={loading || !monthlyActivities.length}
                            type="button"
                        >
                            <Download size={16} />
                            Export Overview
                        </button>
                        )}
                    </div>
            </header>

            <section className="reports-ai-studio">
                <div className="reports-ai-header">
                    <div className="reports-ai-heading">
                        <div className="reports-ai-icon">
                            <Sparkles size={21} />
                        </div>

                        <div>
                            <span>POWERED BY TRACKFLOW AI</span>
                            <h2>Generate a Report</h2>
                            <p>
                                Choose your data source and describe the report
                                you want to create.
                            </p>
                        </div>
                    </div>

                    <span className="reports-ai-badge">
                        <Sparkles size={12} />
                        AI Powered
                    </span>
                </div>

                <div className="reports-ai-editor">
                    <div className="reports-field">
                        <label htmlFor="report-type">Report source</label>

                        <select
                            id="report-type"
                            className="reports-select"
                            value={reportType}
                            onChange={handleReportTypeChange}
                            disabled={generatingPDF}
                        >
                            {REPORT_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>

                        <p className="reports-field-description">
                            {reportTypeInfo?.description}
                        </p>
                    </div>

                    {(isMonthlyReport || isWorkspaceReport) && (
                        <div className="reports-field reports-source-field">
                            <label>Report month</label>

                            <div
                                className="reports-month-picker"
                                ref={monthPickerRef}
                            >
                                <button
                                    type="button"
                                    className="reports-month-trigger"
                                    onClick={() =>
                                        setMonthPickerOpen((open) => !open)
                                    }
                                    aria-expanded={monthPickerOpen}
                                    disabled={generatingPDF}
                                >
                                    <CalendarDays size={17} />

                                    <span>
                                        {selectedMonthDate
                                            ? formatMonth(selectedMonthDate)
                                            : "Select month"}
                                    </span>

                                    <ChevronDown
                                        size={16}
                                        className={monthPickerOpen ? "rotated" : ""}
                                    />
                                </button>

                                {monthPickerOpen && (
                                    <div className="reports-month-popover">
                                        <strong>Choose a month</strong>

                                        <div className="reports-month-grid">
                                            {availableMonths.map((month) => {
                                                const key = getMonthKey(month);

                                                return (
                                                    <button
                                                        type="button"
                                                        key={key}
                                                        className={
                                                            key === selectedMonth
                                                                ? "selected"
                                                                : ""
                                                        }
                                                        onClick={() => selectMonth(key)}
                                                    >
                                                        {month.toLocaleDateString(
                                                            "en-US",
                                                            { month: "short" }
                                                        )}

                                                        <small>
                                                            {month.getFullYear()}
                                                        </small>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="reports-month-navigation">
                                <button
                                    type="button"
                                    onClick={() => changeMonth(-1)}
                                    disabled={currentIndex <= 0 || generatingPDF}
                                    aria-label="Previous month"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => changeMonth(1)}
                                    disabled={
                                        currentIndex < 0 ||
                                        currentIndex >= availableMonths.length - 1 ||
                                        generatingPDF
                                    }
                                    aria-label="Next month"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    )}

                    {isWorkspaceReport && (
                        <fieldset className="reports-field reports-workspaces">
                            <legend>Daily Operations workspaces</legend>
                            {opsWorkspaces.map(item => (
                                <label key={item.workspaceId}>
                                    <input
                                        type="checkbox"
                                        checked={selectedWorkspaces.includes(item.workspaceId)}
                                        onChange={() => toggleWorkspace(item.workspaceId)}
                                        disabled={generatingPDF}
                                    />
                                    {item.workspaceName}
                                </label>
                            ))}
                            {!opsWorkspaces.length && (
                                <p className="reports-field-description">
                                    Create a Daily Operations workspace first.
                                </p>
                            )}
                        </fieldset>
                    )}

                    {reportType === "PROJECT" && (
                        <div className="reports-field reports-source-field">
                            <label htmlFor="report-project">Select project</label>

                            <select
                                id="report-project"
                                className="reports-select"
                                value={selectedProjectId}
                                onChange={handleProjectChange}
                                disabled={generatingPDF || loading}
                            >
                                <option value="">Choose a project</option>

                                {projects.map((project) => (
                                    <option
                                        key={project.projectId}
                                        value={project.projectId}
                                    >
                                        {project.projectName}
                                    </option>
                                ))}
                            </select>

                            {!loading && !projects.length && (
                                <p className="reports-field-description">
                                    No projects are available yet.
                                </p>
                            )}
                        </div>
                    )}

                    {reportType === "TASK" && (
                        <div className="reports-field reports-source-field">
                            <label htmlFor="report-task">Select task</label>

                            <select
                                id="report-task"
                                className="reports-select"
                                value={selectedTaskId}
                                onChange={handleTaskChange}
                                disabled={generatingPDF || loading}
                            >
                                <option value="">Choose a task</option>

                                {tasks.map((task) => (
                                    <option
                                        key={task.taskId}
                                        value={task.taskId}
                                    >
                                        {task.taskTitle}
                                        {task.projectName
                                            ? ` — ${task.projectName}`
                                            : ""}
                                    </option>
                                ))}
                            </select>

                            {!loading && !tasks.length && (
                                <p className="reports-field-description">
                                    No tasks are available yet.
                                </p>
                            )}
                        </div>
                    )}

                    <div className="reports-ai-editor-heading">
                        <label htmlFor="report-prompt">
                            Report instructions
                        </label>

                        <span>Customize the content and layout</span>
                    </div>

                    <textarea
                        id="report-prompt"
                        value={reportPrompt}
                        onChange={(event) => {
                            clearGeneratedPDF();
                            setReportPrompt(event.target.value);
                        }}
                        placeholder="Describe how you want your report to look..."
                        rows={5}
                        maxLength={10000}
                        disabled={generatingPDF}
                    />

                    <div className="reports-ai-editor-footer">
                        <span>{reportPrompt.length}/10000 characters</span>

                        <button
                            type="button"
                            onClick={() => {
                                clearGeneratedPDF();
                                setReportPrompt(DEFAULT_PROMPTS[reportType]);
                            }}
                            disabled={generatingPDF}
                        >
                            <RotateCcw size={12} />
                            Reset instructions
                        </button>
                    </div>

                    <div
                        className="reports-style"
                        onChange={clearGeneratedPDF}
                    >
                        <strong>PDF style</strong>

                        <label>
                            <input type="checkbox" checked={useColors}
                                onChange={(event) => setUseColors(event.target.checked)} />
                            Pick table colors
                        </label>

                        {useColors && (
                            <>
                                <label>
                                    Header
                                    <input type="color" value={colors.header}
                                        onChange={(event) => setColors({ ...colors, header: event.target.value })} />
                                </label>
                                <label>
                                    Rows
                                    <input type="color" value={colors.row}
                                        onChange={(event) => setColors({ ...colors, row: event.target.value })} />
                                </label>
                                <label>
                                    <input type="checkbox" checked={striped}
                                        onChange={(event) => setStriped(event.target.checked)} />
                                    Striped
                                </label>
                                {striped && (
                                    <label>
                                        Second row color
                                        <input type="color" value={colors.stripe}
                                            onChange={(event) => setColors({ ...colors, stripe: event.target.value })} />
                                    </label>
                                )}
                            </>
                        )}

                        <label>
                            Page
                            <select value={orientation} onChange={(event) => setOrientation(event.target.value)}>
                                <option value="">Auto</option>
                                <option value="PORTRAIT">Portrait</option>
                                <option value="LANDSCAPE">Landscape</option>
                            </select>
                        </label>

                        <label>
                            Font
                            <select value={fontFamily} onChange={(event) => setFontFamily(event.target.value)}>
                                <option value="">From instructions</option>
                                <option value="HELVETICA">Helvetica</option>
                                <option value="TIMES">Times</option>
                                <option value="COURIER">Courier</option>
                            </select>
                        </label>

                        <label>
                            <input type="checkbox" checked={pageNumbers}
                                onChange={(event) => setPageNumbers(event.target.checked)} />
                            Page numbers
                        </label>

                        <p>
                            You can also describe the look in your instructions, for example
                            "plain white rows with a red header" or "highlight completed tasks in green".
                        </p>
                    </div>

                    <div className="reports-ai-suggestions">
                        <span>Try a style:</span>

                        {Object.entries(REPORT_PROMPTS).map(
                            ([style, prompt]) => (
                                <button
                                    type="button"
                                    key={style}
                                    disabled={generatingPDF}
                                    onClick={() => {
                                        clearGeneratedPDF();
                                        setReportPrompt(prompt);
                                    }}
                                >
                                    {style}
                                </button>
                            )
                        )}
                    </div>

                    <div className="reports-ai-actions">
                        <button
                            type="button"
                            className="reports-ai-generate"
                            onClick={generateAIReport}
                            disabled={
                                generatingPDF ||
                                loading ||
                                !reportSourceReady ||
                                !reportPrompt.trim()
                            }
                        >
                            {generatingPDF ? (
                                <>
                                    <LoaderCircle
                                        className="reports-spinner"
                                        size={17}
                                    />
                                    Generating report...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={17} />
                                    Generate AI Report
                                </>
                            )}
                        </button>

                        <span className="reports-ai-hint">
                            {loading
                                ? "Loading your report sources..."
                                : !reportSourceReady
                                  ? "Select a valid report source to continue."
                                  : "Your selected source is kept separate from other data."}
                        </span>
                    </div>
                </div>

                {showGeneratedPreview && (
                    <div className="reports-ai-preview">
                        <div className="reports-ai-preview-header">
                            <div>
                                <span>GENERATED DOCUMENT</span>
                                <h3>{generatedLabel}</h3>
                            </div>

                            <button
                                type="button"
                                className="reports-ai-download"
                                onClick={downloadAIReport}
                            >
                                <Download size={16} />
                                Download PDF
                            </button>
                        </div>

                        <iframe
                            className="reports-ai-pdf-frame"
                            src={pdfUrl}
                            title="AI Generated Report"
                        />

                        <p className="reports-ai-preview-note">
                            <FileText size={14} />
                            Review your generated report before downloading.
                        </p>
                    </div>
                )}
            </section>

            {isMonthlyReport && (
                loading ? (
                    <div className="reports-loading">
                        <LoaderCircle className="reports-spinner" size={25} />
                        Gathering your activities...
                    </div>
                ) : (
                    <div className="reports-print-area">
                        <section className="reports-stats-grid">
                            <article className="reports-stat-card">
                                <div className="reports-stat-icon green">
                                    <NotebookPen size={18} />
                                </div>
                                <div>
                                    <span>Total entries</span>
                                    <strong>{stats.entries}</strong>
                                </div>
                            </article>

                            <article className="reports-stat-card">
                                <div className="reports-stat-icon lime">
                                    <CalendarCheck size={18} />
                                </div>
                                <div>
                                    <span>Active days</span>
                                    <strong>{stats.activeDays}</strong>
                                </div>
                            </article>

                            <article className="reports-stat-card">
                                <div className="reports-stat-icon peach">
                                    <Flame size={18} />
                                </div>
                                <div>
                                    <span>Busiest day</span>
                                    <strong className="reports-stat-date">
                                        {stats.busiestDay
                                            ? parseLocalDate(stats.busiestDay).toLocaleDateString(
                                                  "en-US",
                                                  { day: "numeric", month: "short" }
                                              )
                                            : "—"}
                                    </strong>
                                </div>
                            </article>

                            <article className="reports-stat-card">
                                <div className="reports-stat-icon blue">
                                    <TrendingUp size={18} />
                                </div>
                                <div>
                                    <span>Consistency</span>
                                    <strong>{stats.consistency}%</strong>
                                </div>
                            </article>
                        </section>

                        <section className="reports-overview">
                            <div className="reports-overview-icon">
                                <Sparkles size={20} />
                            </div>
                            <div className="reports-overview-content">
                                <span>MONTHLY OVERVIEW</span>
                                <p>{reflection}</p>
                            </div>
                        </section>

                        <section className="reports-insights-grid">
                            <article className="reports-panel">
                                <div className="reports-panel-heading">
                                    <div className="reports-panel-icon green">
                                        <Activity size={17} />
                                    </div>
                                    <div>
                                        <h2>Highlights</h2>
                                        <span>Recent activities</span>
                                    </div>
                                </div>

                                {insights.highlights.length ? (
                                    <div className="reports-compact-list">
                                        {insights.highlights.map((activity) => (
                                            <div
                                                className="reports-compact-item"
                                                key={activity.activityId}
                                            >
                                                <strong>{activity.title}</strong>
                                                <p>
                                                    {activity.description ||
                                                        activity.notes ||
                                                        "Activity recorded."}
                                                </p>
                                                <small>{formatDate(activity.activityDate)}</small>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="reports-muted-empty">
                                        No highlights available yet.
                                    </p>
                                )}
                            </article>

                            <article className="reports-panel">
                                <div className="reports-panel-heading">
                                    <div className="reports-panel-icon lime">
                                        <Award size={17} />
                                    </div>
                                    <div>
                                        <h2>Accomplishments</h2>
                                        <span>Work completed</span>
                                    </div>
                                </div>

                                {insights.accomplishments.length ? (
                                    <div className="reports-compact-list">
                                        {insights.accomplishments.map((activity) => (
                                            <div
                                                className="reports-compact-item"
                                                key={activity.activityId}
                                            >
                                                <strong>{activity.title}</strong>
                                                <p>
                                                    {activity.description ||
                                                        activity.notes ||
                                                        "Recorded in Daily Logs."}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="reports-muted-empty">
                                        No accomplishment-related entries identified.
                                    </p>
                                )}
                            </article>

                            <article className="reports-panel">
                                <div className="reports-panel-heading">
                                    <div className="reports-panel-icon peach">
                                        <BookOpen size={17} />
                                    </div>
                                    <div>
                                        <h2>Learning notes</h2>
                                        <span>Your reflections</span>
                                    </div>
                                </div>

                                {insights.learnings.length ? (
                                    <div className="reports-compact-list">
                                        {insights.learnings.map((activity) => (
                                            <div
                                                className="reports-compact-item"
                                                key={activity.activityId}
                                            >
                                                <strong>{activity.title}</strong>
                                                <p>{activity.notes}</p>
                                                <small>{formatDate(activity.activityDate)}</small>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="reports-muted-empty">
                                        Your Daily Log notes will appear here.
                                    </p>
                                )}
                            </article>
                        </section>

                        <section className="reports-productivity">
                            <div className="reports-productivity-heading">
                                <div>
                                    <span>YOUR ACTIVITY PATTERN</span>
                                    <h2>Productivity</h2>
                                </div>
                                <div className="reports-average">
                                    <strong>{insights.average}</strong>
                                    <span>entries / active day</span>
                                </div>
                            </div>

                            <div className="reports-productivity-content">
                                <div className="reports-chart">
                                    {insights.weeklyData.length ? (
                                        insights.weeklyData.map((item) => {
                                            const max = Math.max(
                                                ...insights.weeklyData.map((week) => week.count)
                                            );

                                            return (
                                                <div
                                                    className="reports-chart-column"
                                                    key={item.week}
                                                >
                                                    <strong>{item.count}</strong>
                                                    <div className="reports-chart-track">
                                                        <div
                                                            className="reports-chart-bar"
                                                            style={{
                                                                height: `${Math.max(8, (item.count / max) * 100)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span>W{item.week}</span>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="reports-muted-empty">
                                            No activity data available.
                                        </p>
                                    )}
                                </div>

                                <div className="reports-productivity-facts">
                                    <div>
                                        <Flame size={17} />
                                        <span>Busiest week</span>
                                        <strong>
                                            {insights.busiestWeek
                                                ? `Week ${insights.busiestWeek.week}`
                                                : "—"}
                                        </strong>
                                    </div>
                                    <div>
                                        <Clock3 size={17} />
                                        <span>Most active day</span>
                                        <strong>
                                            {insights.mostActiveDay
                                                ? formatDate(insights.mostActiveDay[0])
                                                : "—"}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="reports-history">
                            <button
                                type="button"
                                className="reports-history-toggle"
                                onClick={() => setHistoryOpen((open) => !open)}
                                aria-expanded={historyOpen}
                            >
                                <div className="reports-panel-heading">
                                    <div className="reports-panel-icon blue">
                                        <FileText size={17} />
                                    </div>
                                    <div>
                                        <h2>Activity history</h2>
                                        <span>
                                            {stats.entries} recorded{" "}
                                            {stats.entries === 1 ? "entry" : "entries"}
                                        </span>
                                    </div>
                                </div>

                                <ChevronDown
                                    size={19}
                                    className={historyOpen ? "rotated" : ""}
                                />
                            </button>

                            {historyOpen && (
                                <div className="reports-history-content">
                                    {groupedActivities.length ? (
                                        groupedActivities.map(([date, entries]) => (
                                            <div
                                                className="reports-history-day"
                                                key={date}
                                            >
                                                <div className="reports-history-date">
                                                    <span>{formatDate(date)}</span>
                                                    <small>{entries.length} entries</small>
                                                </div>

                                                {entries.map((activity) => (
                                                    <article
                                                        className="reports-history-entry"
                                                        key={activity.activityId}
                                                    >
                                                        <strong>{activity.title}</strong>

                                                        {activity.description && (
                                                            <p>{activity.description}</p>
                                                        )}

                                                        {activity.notes && (
                                                            <small>{activity.notes}</small>
                                                        )}
                                                    </article>
                                                ))}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="reports-muted-empty">
                                            No activities recorded this month.
                                        </p>
                                    )}
                                </div>
                            )}
                        </section>

                        <p className="reports-footer-note">
                            <Sparkles size={13} />
                            Your progress is built one day at a time.
                        </p>
                    </div>
                )
            )}
        </div>
    );
}

export default Reports;