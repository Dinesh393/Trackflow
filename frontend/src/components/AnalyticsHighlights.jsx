import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiRequest } from "../api/api";

const DAYS = 30;

const toKey = date => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
].join("-");

const daysAgo = count => {
    const date = new Date();
    date.setDate(date.getDate() - count);
    return date;
};

// Daily-log consistency plus a short "what needs attention" list.
function AnalyticsHighlights({ deadlines, activeTasks, refreshKey }) {
    const [logs, setLogs] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let active = true;

        apiRequest("/api/activities")
            .then(data => {
                if (!active) return;
                setLogs(Array.isArray(data) ? data : []);
                setFailed(false);
            })
            .catch(() => active && setFailed(true));

        return () => { active = false; };
    }, [refreshKey]);

    const counts = {};
    (logs || []).forEach(log => {
        counts[log.activityDate] = (counts[log.activityDate] || 0) + 1;
    });

    const days = Array.from({ length: DAYS }, (_, i) => {
        const date = daysAgo(DAYS - 1 - i);
        const key = toKey(date);
        return { key, date, count: counts[key] || 0 };
    });

    // A streak stays alive until today ends.
    let streak = 0;
    for (let i = counts[toKey(daysAgo(0))] ? 0 : 1; counts[toKey(daysAgo(i))]; i++) {
        streak += 1;
    }

    const loggedDays = days.filter(day => day.count > 0).length;
    const totalLogs = days.reduce((sum, day) => sum + day.count, 0);

    const overdue = Number(deadlines?.overdueTasks) || 0;
    const dueToday = Number(deadlines?.dueToday) || 0;
    const upcoming = Number(deadlines?.upcomingTasks) || 0;
    const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

    const attention = [
        overdue && { text: `${plural(overdue, "task")} overdue`, tone: "alert", to: "/dashboard/tasks" },
        dueToday && { text: `${plural(dueToday, "task")} due today`, tone: "warn", to: "/dashboard/tasks" },
        upcoming && { text: `${plural(upcoming, "task")} due in the next 7 days`, to: "/dashboard/tasks" },
        logs && !counts[toKey(daysAgo(0))] && { text: "No daily log for today yet", tone: "warn", to: "/dashboard/daily-logs" }
    ].filter(Boolean);

    return (
        <section className="analytics-highlights">

            <article className="analytics-highlight-card">
                <span className="analytics-section-label">CONSISTENCY</span>
                <h2>Daily log habit</h2>

                {failed ? (
                    <p className="analytics-highlight-note">Daily logs couldn't be loaded.</p>
                ) : !logs ? (
                    <p className="analytics-highlight-note">Loading daily logs...</p>
                ) : (
                    <>
                        <div className="analytics-habit-stats">
                            <div><strong>{streak}</strong><span>Day streak</span></div>
                            <div><strong>{loggedDays}/{DAYS}</strong><span>Days logged</span></div>
                            <div><strong>{totalLogs}</strong><span>Logs written</span></div>
                        </div>

                        <div className="analytics-heatmap" role="img"
                            aria-label={`Logs on ${loggedDays} of the last ${DAYS} days`}>
                            {days.map(day => (
                                <i
                                    key={day.key}
                                    className={`level-${Math.min(day.count, 3)}`}
                                    title={`${day.date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}: ${plural(day.count, "log")}`}
                                />
                            ))}
                        </div>
                        <p className="analytics-highlight-note">Last {DAYS} days. A stronger color means more logs.</p>
                    </>
                )}
            </article>

            <article className="analytics-highlight-card">
                <span className="analytics-section-label">FOCUS</span>
                <h2>Needs attention</h2>

                {attention.length ? (
                    <ul className="analytics-attention">
                        {attention.map(item => (
                            <li key={item.text} className={item.tone || ""}>
                                <Link to={item.to}>{item.text}</Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="analytics-highlight-note">You're all caught up.</p>
                )}

                <p className="analytics-highlight-note">{plural(activeTasks, "task")} still open.</p>
            </article>

        </section>
    );
}

export default AnalyticsHighlights;
