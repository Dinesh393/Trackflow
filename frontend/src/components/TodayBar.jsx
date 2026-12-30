import { Link } from "react-router-dom";
import { ListTodo, PenLine } from "lucide-react";

// Shown above every dashboard page: today, this week, and the two daily actions.
function TodayBar() {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const week = Array.from({ length: 7 }, (_, i) => {
        const day = new Date(monday);
        day.setDate(monday.getDate() + i);
        return day;
    });
    const format = (date, options) => date.toLocaleDateString("en-IN", options);

    return (
        <section className="today-bar" aria-label="Today">
            <p className="today-date">
                <strong>{format(today, { weekday: "long" })}</strong>
                <span>{format(today, { day: "numeric", month: "long", year: "numeric" })}</span>
            </p>
            <Link className="today-week" to="/dashboard/calendar" aria-label="Open calendar">
                {week.map(day => (
                    <span key={day.getDate()} className={day.toDateString() === today.toDateString() ? "is-today" : ""}>
                        <small>{format(day, { weekday: "narrow" })}</small>
                        <b>{day.getDate()}</b>
                    </span>
                ))}
            </Link>
            <div className="today-actions">
                <Link className="today-primary" to="/dashboard/daily-logs"><PenLine size={17} /> Log today’s work</Link>
                <Link to="/dashboard/tasks"><ListTodo size={17} /> View tasks</Link>
            </div>
        </section>
    );
}

export default TodayBar;
