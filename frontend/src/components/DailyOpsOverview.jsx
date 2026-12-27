import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
        ["Logs this month", thisMonth.length],
        ["Days recorded this month", new Set(thisMonth.map(log => log.activityDate)).size],
        ["Total logs", logs.length]
    ];
    const base = `/dashboard/workspaces/${workspaceId}`;

    return (
        <div className="ops-overview">
            <div className="ops-stats">
                {stats.map(([label, value]) => (
                    <article key={label}><strong>{value}</strong><span>{label}</span></article>
                ))}
            </div>

            <h2>Recent entries</h2>
            {logs.length === 0 ? (
                <p>No logs yet. <Link to={`${base}/daily-logs`}>Add your first daily log</Link>.</p>
            ) : (
                <ul>
                    {logs.slice(0, 5).map(log => (
                        <li key={log.activityId}>
                            <span>{new Date(`${log.activityDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                            {log.title}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default DailyOpsOverview;
