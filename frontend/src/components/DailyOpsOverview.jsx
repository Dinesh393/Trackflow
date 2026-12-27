import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, ChevronRight, ClipboardList, Layers, Plus } from "lucide-react";
import { apiRequest } from "../api/api";
import "./DailyOpsOverview.css";

function DailyOpsOverview({ workspaceId }) {
    const [logs, setLogs] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        setLogs(null);
        setError("");
        apiRequest(`/api/activities?workspaceId=${workspaceId}`)
            .then(data => active && setLogs(Array.isArray(data) ? data : []))
            .catch(err => active && setError(err.message || "Unable to load daily logs."));
        return () => { active = false; };
    }, [workspaceId]);

    if (error) return <p role="alert">{error}</p>;
    if (!logs) return <p>Loading dashboard...</p>;

    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const thisMonth = logs.filter(log => log.activityDate.startsWith(month));
    const stats = [
        ["Logs this month", thisMonth.length, ClipboardList],
        ["Days recorded this month", new Set(thisMonth.map(log => log.activityDate)).size, CalendarCheck],
        ["Total logs", logs.length, Layers]
    ];
    const base = `/dashboard/workspaces/${workspaceId}`;
    const recent = [...logs]
        .sort((a, b) => b.activityDate.localeCompare(a.activityDate) || b.activityId - a.activityId)
        .slice(0, 5);
    const format = (key, options) =>
        new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", options);

    return (
        <div className="ops-overview">
            <div className="ops-stats">
                {stats.map(([label, value, Icon]) => (
                    <article key={label}>
                        <i><Icon size={21} /></i>
                        <div><strong>{value}</strong><span>{label}</span></div>
                    </article>
                ))}
            </div>

            <section className="ops-recent">
                <header>
                    <h2>Recent entries</h2>
                    <Link className="ops-add" to={`${base}/daily-logs`}>
                        <Plus size={17} /> Add daily log
                    </Link>
                </header>

                {recent.length === 0 ? (
                    <p className="ops-empty">No logs yet. Add your first daily log to start this workspace.</p>
                ) : (
                    <ul>
                        {recent.map(log => (
                            <li key={log.activityId}>
                                <Link to={`${base}/daily-logs`}>
                                    <time dateTime={log.activityDate}>
                                        <b>{format(log.activityDate, { day: "2-digit" })}</b>
                                        {format(log.activityDate, { month: "short" })}
                                    </time>
                                    <span>
                                        <strong>{log.title}</strong>
                                        <small>{log.description || format(log.activityDate, { weekday: "long" })}</small>
                                    </span>
                                    <ChevronRight size={18} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default DailyOpsOverview;