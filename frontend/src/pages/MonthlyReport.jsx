import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Download, FileText, LoaderCircle, Sparkles } from "lucide-react";
import { apiRequest, apiRequestBlob } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";
import "./MonthlyReport.css";

// The last 12 months, newest first. The server rejects months before you joined.
const MONTHS = Array.from({ length: 12 }, (_, i) => {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return {
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        label: date.toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    };
});

function MonthlyReport() {
    const { workspaceId } = useParams();
    const { showToast } = useToast();
    const [workspaces, setWorkspaces] = useState([]);
    const [selected, setSelected] = useState([Number(workspaceId)]);
    const [month, setMonth] = useState(MONTHS[0].value);
    const [instructions, setInstructions] = useState("");
    const [busy, setBusy] = useState(false);
    const [report, setReport] = useState(null);
    // Ignores a slow response after the choices have changed.
    const request = useRef(0);

    useEffect(() => {
        apiRequest("/api/workspaces")
            .then(data => setWorkspaces(
                (data || []).filter(item => item.mode === "DAILY_OPERATIONS")))
            .catch(err => showToast(err.message || "Unable to load workspaces.", "error"));
    }, [showToast]);

    useEffect(() => () => {
        if (report) URL.revokeObjectURL(report.url);
    }, [report]);

    const reset = () => {
        request.current += 1;
        setBusy(false);
        setReport(null);
    };

    useEffect(() => {
        reset();
        setSelected([Number(workspaceId)]);
    }, [workspaceId]);

    const toggle = id => {
        reset();
        setSelected(previous => previous.includes(id)
            ? previous.filter(item => item !== id)
            : [...previous, id]);
    };

    const generate = async () => {
        reset();
        const current = request.current;
        setBusy(true);
        try {
            const blob = await apiRequestBlob("/api/reports/preview", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/pdf" },
                body: JSON.stringify({
                    reportType: "MONTHLY_WORKSPACE_REPORT",
                    month,
                    workspaceIds: selected,
                    prompt: instructions.trim()
                })
            });
            if (!blob?.size) throw new Error("The generated PDF is empty.");
            if (current !== request.current) return;
            setReport({ url: URL.createObjectURL(blob), month });
            showToast("Monthly report generated.", "success");
        } catch (err) {
            if (current === request.current) {
                showToast(err.message || "Unable to generate the report.", "error");
            }
        } finally {
            if (current === request.current) setBusy(false);
        }
    };

    return (
        <div className="monthly-report">
            <section className="monthly-card">
                <h2>Monthly report</h2>
                <p>One PDF built from your daily logs.</p>

                <label className="monthly-field">
                    Month
                    <select value={month} onChange={event => { reset(); setMonth(event.target.value); }}>
                        {MONTHS.map(item => (
                            <option key={item.value} value={item.value}>{item.label}</option>
                        ))}
                    </select>
                </label>

                <fieldset>
                    <legend>Workspaces to include</legend>
                    <div className="monthly-chips">
                        {workspaces.map(item => (
                            <label key={item.workspaceId}
                                className={selected.includes(item.workspaceId) ? "selected" : ""}>
                                <input
                                    type="checkbox"
                                    checked={selected.includes(item.workspaceId)}
                                    onChange={() => toggle(item.workspaceId)}
                                />
                                {item.workspaceName}
                            </label>
                        ))}
                    </div>
                </fieldset>

                <label className="monthly-field">
                    Summary instructions (optional)
                    <textarea
                        rows={3}
                        maxLength={2000}
                        value={instructions}
                        onChange={event => { reset(); setInstructions(event.target.value); }}
                        placeholder="Example: Keep the summary short and formal."
                    />
                </label>

                <button type="button" className="monthly-button"
                    onClick={generate} disabled={busy || !selected.length}>
                    {busy
                        ? <LoaderCircle size={17} className="monthly-spin" />
                        : <Sparkles size={17} />}
                    {busy ? "Generating, please wait..." : "Generate report"}
                </button>
            </section>

            <section className="monthly-card monthly-preview">
                {report ? (
                    <>
                        <a className="monthly-button" href={report.url}
                            download={`TrackFlow-Monthly-Report-${report.month}.pdf`}>
                            <Download size={17} /> Download PDF
                        </a>
                        <iframe src={report.url} title="Monthly report preview" />
                    </>
                ) : (
                    <div className="monthly-empty">
                        <FileText size={34} />
                        <p>Your report preview will appear here.</p>
                    </div>
                )}
            </section>
        </div>
    );
}

export default MonthlyReport;
