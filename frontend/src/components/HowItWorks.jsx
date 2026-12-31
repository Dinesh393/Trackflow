import React, { useEffect, useState } from "react";
import {
  BriefcaseBusiness, FolderKanban, ListTodo, ClipboardList,
  CalendarDays, BarChart3, FileText, Settings, Pause, Play
} from "lucide-react";
import "./HowItWorks.css";

// kind picks the animated preview; items are the labels shown inside it.
const GUIDE = [
  { name: "Workspaces", icon: BriefcaseBusiness, kind: "cards",
    intro: "Start here. A workspace keeps one part of your life separate from the rest.",
    steps: ["Open Workspaces and press Create Workspace.", "Give it a name, such as Office, College or Personal.", "Open it to see the work that belongs there."],
    items: ["Office", "College", "Personal"] },
  { name: "Projects & Tasks", icon: FolderKanban, kind: "bars",
    intro: "Break a workspace into projects and follow how far each one has come.",
    steps: ["Press Create Project and choose its workspace.", "Set the status: Not Started, In Progress, On Hold or Completed.", "Open the project to add and manage its tasks."],
    items: ["Website redesign", "Exam preparation", "Portfolio"] },
  { name: "All Tasks", icon: ListTodo, kind: "checks",
    intro: "Every task from every project in one list.",
    steps: ["Press Create Task and pick its priority: Minimal, Moderate or Immediate.", "Change the status from To Do to In Progress to Completed.", "Use the filters to find what needs you first."],
    items: ["Fix the login page", "Write unit tests", "Update documentation"] },
  { name: "Daily Logs", icon: ClipboardList, kind: "lines",
    intro: "Write down what you did, so your effort is not forgotten.",
    steps: ["Choose the date and press New Daily Log.", "Record what you worked on and what comes next.", "Press Add another log for a second piece of work."],
    items: ["Built the reports filter", "Learned JWT refresh tokens", "Next: deploy the app"] },
  { name: "Calendar", icon: CalendarDays, kind: "grid",
    intro: "See events, tasks and projects by date.",
    steps: ["Press Add event and choose Meeting, Interview, Reminder or another type.", "Use Show items to switch events, tasks and projects on or off.", "Press Today to jump back to the current date."],
    items: ["Meeting", "Interview", "Reminder"] },
  { name: "Analytics", icon: BarChart3, kind: "chart",
    intro: "Charts built from your own work. There is nothing to fill in.",
    steps: ["Check task distribution and priorities.", "Follow your productivity trend and upcoming deadlines.", "Compare progress across projects and workspaces."],
    items: ["Task distribution", "Productivity trend"] },
  { name: "Reports", icon: FileText, kind: "lines",
    intro: "Turn your records into something you can hand to a manager or mentor.",
    steps: ["Pick a report: Daily Logs, Workflow, Project or Task.", "Press Generate AI Report to get a written summary.", "Press Download PDF to save and share it."],
    items: ["Highlights", "Accomplishments", "Learning notes"] },
  { name: "Settings", icon: Settings, kind: "checks",
    intro: "Make TrackFlow yours and keep the account safe.",
    steps: ["Update your details under Profile.", "Change theme and text size under Appearance.", "Manage your password under Security and your records under Your data."],
    items: ["Profile", "Appearance", "Security"] }
];

const DURATION = 7000;

function HowItWorks() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % GUIDE.length), DURATION);
    return () => clearTimeout(timer);
  }, [index, playing]);

  const current = GUIDE[index];
  const Icon = current.icon;

  const choose = (i) => {
    setIndex(i);
    setPlaying(false);
  };

  return (
    <section className="how-section" id="how-it-works">
      <div className="section-wrap">
        <header className="hiw-head">
          <h2>How to use your dashboard</h2>
          <p>Choose any part to see what it does and how to use it.</p>
          <button type="button" className="hiw-play" onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
            {playing ? "Pause tour" : "Play tour"}
          </button>
        </header>

        <div className="hiw-tabs" role="group" aria-label="Dashboard sections">
          {GUIDE.map(({ name, icon: TabIcon }, i) => (
            <button key={name} type="button" aria-pressed={i === index}
              className={`hiw-tab ${i === index ? "is-active" : ""}`}
              onClick={() => choose(i)}>
              <TabIcon size={17} />
              <span>{name}</span>
              {i === index && playing && (
                <i style={{ animationDuration: `${DURATION}ms` }} />
              )}
            </button>
          ))}
        </div>

        {/* The key restarts the animations for each section */}
        <div className="hiw-stage" key={current.name}>
          <div className="hiw-copy">
            <h3>{current.name}</h3>
            <p>{current.intro}</p>
            <ol>
              {current.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>

          <div className={`hiw-screen hiw-${current.kind}`} aria-hidden="true">
            <div className="hiw-bar"><Icon size={16} /> {current.name}</div>
            {current.kind === "grid" && (
              <div className="hiw-days">
                {Array.from({ length: 21 }, (_, i) => (
                  <b key={i} style={{ "--n": i }} className={[3, 9, 16].includes(i) ? "on" : ""} />
                ))}
              </div>
            )}
            {current.kind === "chart" && (
              <div className="hiw-columns">
                {[45, 70, 55, 90, 65, 100].map((h, i) => (
                  <b key={i} style={{ height: `${h}%`, "--n": i }} />
                ))}
              </div>
            )}
            {current.items.map((item, i) => (
              <div className="hiw-row" key={item} style={{ "--n": i }}>
                <em />
                <span>{item}</span>
                {current.kind === "bars" && <u style={{ "--w": `${80 - i * 25}%` }} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
