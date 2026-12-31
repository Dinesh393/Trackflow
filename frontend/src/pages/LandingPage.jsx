import React, { useEffect, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check,
  CheckCircle2, ChevronRight, ClipboardList, FileText, FolderKanban,
  Layers3, Menu, Sparkles, Target, Users, X, Clock3, ListTodo
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import HowItWorks from "../components/HowItWorks";
import "./LandingPage.css";

function FlowPreview() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((v) => (v + 1) % 3), 2600);
    return () => window.clearInterval(timer);
  }, []);

  const steps = [
    { icon: ClipboardList, title: "Daily work captured", detail: "A clear record of what moved forward today.", tag: "DAILY LOG", color: "mint" },
    { icon: FolderKanban, title: "Projects stay organised", detail: "Tasks and priorities stay connected to the right work.", tag: "PROJECTS", color: "lime" },
    { icon: BarChart3, title: "Progress becomes visible", detail: "Turn consistent updates into useful insights.", tag: "INSIGHTS", color: "blue" }
  ];
  const current = steps[active];
  const Icon = current.icon;

  return (
    <div className="flow-stage" aria-label="Animated preview of the TrackFlow workflow">
      <div className="flow-stage-top"><span className="window-dots"><i/><i/><i/></span><span>YOUR WORK, IN ONE VIEW</span><span className="flow-live"><i/> LIVE PREVIEW</span></div>
      <div className="flow-board">
        <div className="flow-sidebar"><div className="flow-mini-brand"><Layers3 size={17}/></div><span className="side-active"><CalendarDays size={16}/></span><span><FolderKanban size={16}/></span><span><ListTodo size={16}/></span><span><BarChart3 size={16}/></span></div>
        <div className="flow-main">
          <div className="flow-greeting"><div><small>WEDNESDAY · YOUR WORKSPACE</small><h3>A little progress, every day.</h3></div><span className="flow-avatar">D</span></div>
          <div className="flow-stats"><div><small>PROJECTS</small><b>04</b><span>Across your workspaces</span></div><div><small>TASKS COMPLETED</small><b>18</b><span className="positive"><Check size={12}/> Moving forward</span></div><div><small>ACTIVITY</small><b>12</b><span>This month</span></div></div>
          <div className="flow-lower">
            <div className="flow-timeline"><div className="flow-block-title">Recent activity <span>View all <ChevronRight size={13}/></span></div>
              {steps.map((step, i) => { const StepIcon = step.icon; return <div className={`flow-item ${active === i ? "is-current" : ""}`} key={step.tag}><span className="flow-item-icon"><StepIcon size={15}/></span><div><b>{step.title}</b><small>{i === 0 ? "Today · Daily log" : i === 1 ? "Website refresh · Project" : "Weekly overview · Analytics"}</small></div><CheckCircle2 size={15} className="flow-done"/></div>; })}
            </div>
            <div className="flow-focus"><span className={`focus-icon ${current.color}`}><Icon size={19}/></span><small>THE TRACKFLOW FLOW</small><b key={current.title} className="focus-title">{current.title}</b><p>{current.detail}</p><div className="focus-progress"><i style={{ width: `${(active + 1) * 33.333}%` }}/></div><div className="focus-foot"><span>{current.tag}</span><span>0{active + 1} / 03</span></div></div>
          </div>
        </div>
      </div>
      <div className="flow-float float-note"><span><CheckCircle2 size={17}/></span><div><b>Small steps add up.</b><small>Your progress stays in view.</small></div></div>
      <div className="flow-float float-report"><span><FileText size={17}/></span><div><b>Ready when you are</b><small>Clear reports from your work.</small></div></div>
      <div className="flow-pagination" aria-label="Preview stage"><span className="flow-pips">{steps.map((s, i) => <button key={s.tag} aria-label={`Show ${s.tag.toLowerCase()} preview`} aria-pressed={active === i} onClick={() => setActive(i)}/>)}</span><span>{current.tag}</span></div>
    </div>
  );
}

function MiniCalendar() {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const dates = [null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
  return <div className="feature-calendar"><div className="feature-calendar-head"><b>December 2026</b><span>Activity view</span></div><div className="feature-calendar-grid">{days.map((d, i) => <small key={i}>{d}</small>)}{dates.map((d, i) => <span key={i} className={`${d === 30 ? "today" : ""} ${[2, 7, 11, 15, 18, 22, 26, 30].includes(d) ? "has-work" : ""}`}>{d || ""}</span>)}</div><div className="calendar-key"><i/> Days with activity <b>·</b> Select a date to review your work</div></div>;
}

export default function LandingPage({ openAuth, signedIn, logout, ready }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const go = (path) => signedIn ? navigate(path) : openAuth("login");
  const navItems = [["Features", "#features"], ["How it works", "#how-it-works"], ["Why TrackFlow", "#about"], ["FAQ", "#faq"]];
  return <div className={`landing-page ${ready ? "landing-ready" : ""}`}>
    <a className="landing-skip" href="#landing-main">Skip to content</a>
    <header className="landing-header">
      <a className="landing-brand" href="#home" aria-label="TrackFlow home"><span><Layers3 size={20}/></span>track<span>flow</span></a>
      <button className="landing-menu" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? "is-open" : ""} aria-label="Main navigation">{navItems.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}<div className="landing-menu-actions"><button className="menu-login" onClick={() => { setMenuOpen(false); signedIn ? logout() : openAuth("login"); }}>{signedIn ? "Log out" : "Log in"}</button><button className="menu-start" onClick={() => { setMenuOpen(false); signedIn ? navigate("/dashboard") : openAuth("signup"); }}>{signedIn ? "Open dashboard" : "Get started"}<ArrowUpRight size={16}/></button></div></nav>
      <div className="landing-header-actions">{signedIn ? <button className="landing-login" onClick={logout}>Log out</button> : <button className="landing-login" onClick={() => openAuth("login")}>Log in</button>}<button className="landing-header-cta" onClick={() => signedIn ? navigate("/dashboard") : openAuth("signup")}>{signedIn ? "Open dashboard" : "Get started"}<ArrowUpRight size={16}/></button></div>
    </header>

    <main id="landing-main">
      <section className="landing-hero" id="home"><div className="landing-hero-inner">
        <div className="hero-content"><div className="landing-eyebrow"><i/> A CLEARER WAY TO MOVE FORWARD</div><h1>Make your work<br/> <em>count.</em></h1><p className="landing-lead">Your projects, daily work and progress — brought together in one calm, organised space. Spend less time chasing updates and more time moving things forward.</p><div className="landing-hero-actions"><button className="landing-primary" onClick={() => openAuth("signup")}>Start tracking for free <ArrowRight size={17}/></button><a className="landing-secondary" href="#how-it-works">Explore how it works <span>↘</span></a></div><div className="hero-assurance"><span><CheckCircle2 size={16}/> Keep your work organised</span><span><CheckCircle2 size={16}/> See progress clearly</span></div></div>
        <FlowPreview/>
      </div><div className="hero-bottom-line"><span>ONE PLACE FOR THE WORK THAT MATTERS</span><div><span><Users size={16}/> Individuals & teams</span><span><Target size={16}/> Goals & projects</span><span><Clock3 size={16}/> Everyday progress</span></div></div></section>

      <section className="landing-features" id="features"><div className="landing-section-heading"><span className="landing-kicker">BUILT AROUND YOUR EVERYDAY WORK</span><h2>From busy days to<br/><em>clear progress.</em></h2><p>TrackFlow gives every part of your work a place — and helps you understand how it all adds up.</p></div>
        <div className="landing-feature-grid">
          <article className="landing-feature feature-calendar-card"><span className="landing-feature-icon"><CalendarDays size={21}/></span><span className="feature-number">01 / DAILY LOGS</span><h3>Remember what you did.</h3><p>Capture daily activities by date. Add more than one entry, then return to any day to see the work behind your progress.</p><MiniCalendar/></article>
          <article className="landing-feature"><span className="landing-feature-icon icon-green"><FolderKanban size={21}/></span><span className="feature-number">02 / WORKSPACES</span><h3>Give every project a home.</h3><p>Separate different areas of work into workspaces. Organise projects, tasks, priorities and status without losing the bigger picture.</p><div className="workspace-stack"><div><span className="workspace-dot dot-one"/> Product development <b>03 projects</b></div><div><span className="workspace-dot dot-two"/> Learning & growth <b>02 projects</b></div><div><span className="workspace-dot dot-three"/> Personal goals <b>04 projects</b></div></div></article>
          <article className="landing-feature"><span className="landing-feature-icon icon-blue"><BarChart3 size={21}/></span><span className="feature-number">03 / ANALYTICS</span><h3>Make progress visible.</h3><p>See task distribution, project progress, upcoming deadlines and activity trends in one useful overview.</p><div className="mini-bars"><div><span>Mon</span><i style={{height:"36%"}}/></div><div><span>Tue</span><i style={{height:"58%"}}/></div><div><span>Wed</span><i style={{height:"78%"}}/></div><div><span>Thu</span><i style={{height:"48%"}}/></div><div><span>Fri</span><i style={{height:"92%"}}/></div><div><span>Sat</span><i style={{height:"65%"}}/></div><div><span>Sun</span><i style={{height:"32%"}}/></div></div><small className="chart-caption">A simple view of your activity over time</small></article>
          <article className="landing-feature report-feature"><span className="landing-feature-icon icon-lime"><FileText size={21}/></span><span className="feature-number">04 / REPORTS</span><h3>Turn updates into a story.</h3><p>Create focused reports from your daily logs, workflow, projects or tasks. Keep the important details ready to review and share.</p><div className="report-sheet"><div className="report-sheet-mark"><FileText size={18}/></div><div><b>Progress summary</b><small>Your selected work, clearly presented</small></div><span>PDF</span></div></article>
        </div>
      </section>

      <HowItWorks/>

      <section className="landing-about" id="about"><div className="about-inner"><div className="about-visual"><div className="about-ring ring-a"/><div className="about-ring ring-b"/><div className="about-logo"><Layers3 size={31}/><b>trackflow</b><small>Make every day count.</small></div><span className="about-chip chip-top"><Check size={14}/> Work captured</span><span className="about-chip chip-bottom"><BarChart3 size={15}/> Progress in view</span></div><div className="about-copy"><span className="landing-kicker">WHY TRACKFLOW</span><h2>Good work deserves<br/><em>to be remembered.</em></h2><p>Progress is often made in small pieces: a task completed, a problem solved, a new skill practised, a project moved forward.</p><p>TrackFlow brings those pieces together. It helps you keep a record of your effort, stay on top of what matters and look back at how far you have come.</p><button className="landing-text-link" onClick={() => openAuth("signup")}>Build your progress trail <ArrowRight size={16}/></button></div></div></section>

      <section className="landing-faq" id="faq"><div className="landing-section-heading"><span className="landing-kicker">GOOD TO KNOW</span><h2>A few things you<br/><em>might be wondering.</em></h2></div><div className="landing-faq-list"><details><summary>What can I manage with TrackFlow?<span>+</span></summary><p>You can organise workspaces, projects and tasks, record daily activities, use a calendar, review analytics and generate reports.</p></details><details><summary>Can I keep different areas of work separate?<span>+</span></summary><p>Yes. Create separate workspaces for different teams, roles, personal goals or learning, then organise each one with its own projects.</p></details><details><summary>Can I record more than one activity in a day?<span>+</span></summary><p>Yes. Daily logs are date-based, and you can add multiple entries for the same day.</p></details><details><summary>What can I include in a report?<span>+</span></summary><p>TrackFlow supports Daily Logs, Workflow, Project and Task reports, so you can focus on the source of information you want to review.</p></details><details><summary>How do I get started?<span>+</span></summary><p>Create an account, set up a workspace and add your first project or daily activity. You can build from there at your own pace.</p></details></div></section>

      <section className="landing-cta"><div className="landing-cta-inner"><div className="cta-decoration"><span/><span/><span/></div><span className="landing-kicker">START WITH TODAY</span><h2>One day at a time.<br/><em>One clearer picture.</em></h2><p>Bring your work together and give your progress the attention it deserves.</p><button className="landing-cta-button" onClick={() => signedIn ? navigate("/dashboard") : openAuth("signup")}>{signedIn ? "Go to your dashboard" : "Get started with TrackFlow"}<ArrowRight size={17}/></button><small>Plan your work. Capture your effort. See it add up.</small></div></section>
    </main>

    <footer className="landing-footer"><div className="footer-main"><div className="footer-brand-block"><a className="landing-brand" href="#home"><span><Layers3 size={20}/></span>track<span>flow</span></a><p>A little more clarity in every day.<br/>A better view of everything you do.</p></div><div className="footer-links"><b>Explore</b><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#about">Why TrackFlow</a><a href="#faq">FAQ</a></div><div className="footer-links"><b>Your workspace</b><button onClick={() => go("/dashboard/calendar")}>Calendar</button><button onClick={() => go("/dashboard/projects")}>Projects & tasks</button><button onClick={() => go("/dashboard/daily-logs")}>Daily logs</button><button onClick={() => go("/dashboard/reports")}>Reports</button></div><div className="footer-links footer-contact"><b>Have a question?</b><a href="mailto:hellotrackflow@gmail.com">hellotrackflow@gmail.com</a><span>We'd be glad to hear from you.</span></div></div><div className="footer-bottom"><span>© 2026 TrackFlow. All rights reserved.</span><div><button onClick={() => navigate("/privacy")}>Privacy</button><button onClick={() => navigate("/terms")}>Terms</button><a href="#home">Back to top ↑</a></div><span>Made for everyday progress</span></div></footer>
  </div>;
}
