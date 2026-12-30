import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight, ArrowUpRight, CalendarDays, Check, ClipboardList,
  FileSpreadsheet, FileText, FolderKanban, Layers3, Menu, Pause, Play, X
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import HowItWorks from "../components/HowItWorks";
import "./Landing.css";

const NOTE = "Fixed the login page";

const STAGES = [
  { title: "You write it down", icon: ClipboardList },
  { title: "Your project moves", icon: FolderKanban },
  { title: "Your report is ready", icon: FileText }
];

const AUDIENCES = [
  {
    name: "Students",
    line: "Keep a record of what you learn and build, so your mentor review or interview has real examples.",
    spaces: ["College", "Placement prep", "Mini project"],
    log: "Practised SQL joins and finished the ER diagram"
  },
  {
    name: "Working professionals",
    line: "Answer “what did you do this month?” from your records instead of from memory.",
    spaces: ["Office", "Upskilling", "Personal"],
    log: "Reviewed two pull requests and fixed the export bug"
  },
  {
    name: "Freelancers",
    line: "Give every client a separate space and send them a clear summary of the work done.",
    spaces: ["Client website", "Client app", "My portfolio"],
    log: "Delivered the homepage draft and noted the feedback"
  }
];

const FAQS = [
  ["What can I record in TrackFlow?", "Daily activities, progress, challenges and next steps, grouped by workspace and project."],
  ["Can I keep work and personal goals apart?", "Yes. Each workspace has its own projects, so company work, personal goals and learning never mix."],
  ["How do reports work?", "Choose the records you want, then download them as a PDF or Excel file. You can also generate an AI summary."],
  ["What do I get after signing in?", "Workspaces, projects, tasks, daily logs, a calendar, analytics, reports and settings."]
];

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Loops through: daily log -> project progress -> report. */
function WorkFlow({ ready }) {
  const [still] = useState(reducedMotion);
  const [stage, setStage] = useState(still ? 2 : 0);
  const [typed, setTyped] = useState(still ? NOTE.length : 0);
  const [playing, setPlaying] = useState(!still);

  useEffect(() => {
    if (!ready || !playing) return;

    if (stage === 0 && typed < NOTE.length) {
      const t = setTimeout(() => setTyped(typed + 1), 60);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => {
      const next = (stage + 1) % STAGES.length;
      if (next === 0) setTyped(0);
      setStage(next);
    }, stage === 2 ? 4200 : stage === 1 ? 2600 : 1100);

    return () => clearTimeout(t);
  }, [ready, playing, stage, typed]);

  const jump = (i) => {
    setPlaying(false);
    setTyped(NOTE.length);
    setStage(i);
  };

  const state = (i) => (i === stage ? "is-now" : i < stage ? "is-done" : "is-next");
  const logged = stage > 0;

  return (
    <div className="lp-flow">
      <div className="lp-flow-top">
        <b>From a note to a report</b>
        <button type="button" onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause animation" : "Play animation"}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>

      <ol>
        {STAGES.map(({ title, icon: Icon }, i) => (
          <li key={title} className={state(i)}>
            <button type="button" className="lp-node" onClick={() => jump(i)}
              aria-label={`Show step: ${title}`}>
              {i < stage ? <Check size={17} strokeWidth={3} /> : <Icon size={17} />}
            </button>

            <div className="lp-step">
              <h3>{title}</h3>

              {i === 0 && (
                <p className="lp-note">
                  {NOTE.slice(0, typed)}
                  {stage === 0 && <i className="lp-caret" />}
                </p>
              )}

              {i === 1 && (
                <div className="lp-project">
                  <div>
                    <span>Website redesign</span>
                    <b>{logged ? "3 of 4 tasks" : "2 of 4 tasks"}</b>
                  </div>
                  <div className="lp-track">
                    <i style={{ transform: `scaleX(${logged ? 0.75 : 0.5})` }} />
                  </div>
                </div>
              )}

              {i === 2 && (
                <div className="lp-report">
                  <div className="lp-lines" aria-hidden="true"><i /><i /><i /></div>
                  <span><FileText size={15} /> PDF</span>
                  <span><FileSpreadsheet size={15} /> Excel</span>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <small>Example preview</small>
    </div>
  );
}

/* Adds .is-seen once a section scrolls into view. */
function useReveal(rootRef, ready) {
  useEffect(() => {
    if (!ready || !rootRef.current) return;

    const items = rootRef.current.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-seen"));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-seen");
        io.unobserve(e.target);
      });
    }, { threshold: 0.25 });

    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootRef, ready]);
}

function LandingPage({ openAuth, signedIn, logout, ready }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [audience, setAudience] = useState(0);
  const navigate = useNavigate();
  const mainRef = useRef(null);
  useReveal(mainRef, ready);

  const who = AUDIENCES[audience];

  const navItems = [
    ["Features", "#features"],
    ["How it works", "#how-it-works"],
    ["About", "#about"]
  ];

  return (
    <>

      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">

        <a className="brand" href="#home" aria-label="TrackFlow home">
          <span className="brand-mark">
            <Layers3 size={20} strokeWidth={2.5} />
          </span>
          <span>track<span>flow</span></span>
        </a>

        <button
          className="mobile-menu"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav
          id="main-nav"
          aria-label="Primary"
          className={`main-nav ${menuOpen ? "open" : ""}`}
        >
          {navItems.map(([label, href]) => (
            <a
              key={label}
              href={href}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}

          <a
            className="mobile-nav-link"
            href="#contact"
            onClick={() => setMenuOpen(false)}
          >
            Contact
          </a>

          <div className="mobile-auth">
            {signedIn ? (
              <button
                className="button button-outline"
                onClick={logout}
              >
                Log out
              </button>
            ) : (
              <button
                className="button button-outline"
                onClick={() => openAuth("login")}
              >
                Log in
              </button>
            )}

            <button
              className="button button-dark"
              onClick={() => openAuth("signup")}
            >
              Get started <ArrowUpRight size={16} />
            </button>
          </div>
        </nav>

        <div className="header-actions">
          {signedIn ? (
            <button className="text-button" onClick={logout}>
              Log out
            </button>
          ) : (
            <button
              className="text-button"
              onClick={() => openAuth("login")}
            >
              Log in
            </button>
          )}

          <button
            className="button button-dark header-cta"
            onClick={() => openAuth("signup")}
          >
            Get started <ArrowUpRight size={16} />
          </button>
        </div>

      </header>

      <main id="main" ref={mainRef}>

        <section className="section-wrap lp-hero" id="home">
          <div className="lp-hero-copy">
            <h1>Make every day <span>count.</span></h1>

            <p>
              Write down what you did today. TrackFlow keeps it with the right
              project and turns it into a report when someone asks.
            </p>

            <div className="lp-actions">
              <button className="button button-primary" onClick={() => openAuth("signup")}>
                Start tracking for free <ArrowRight size={17} />
              </button>
              <a className="button button-light" href="#how-it-works">
                See how it works
              </a>
            </div>
          </div>

          <WorkFlow ready={ready} />
        </section>

        <section className="section-wrap lp-features" id="features">
          <header className="lp-head">
            <h2>Stop rebuilding your month from memory</h2>
            <p>Each part of TrackFlow answers a question you will be asked sooner or later.</p>
          </header>

          <article className="lp-row" data-reveal>
            <div>
              <CalendarDays size={24} />
              <h3>“What did you do last Tuesday?”</h3>
              <p>Open the date on your calendar and see the events, tasks and projects for that day.</p>
            </div>
            <div className="lp-week" aria-hidden="true">
              {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
                <div key={d} className={i === 1 ? "is-picked" : ""} style={{ "--n": i }}>
                  <b>{d}</b><i /><i />
                </div>
              ))}
            </div>
          </article>

          <article className="lp-row" data-reveal>
            <div>
              <FolderKanban size={24} />
              <h3>“How far along is the project?”</h3>
              <p>Split work into workspaces, projects and tasks. Move each task from To Do to Completed and analytics updates from your own records.</p>
            </div>
            <div className="lp-bars" aria-hidden="true">
              {[["Website redesign", 0.75], ["Exam preparation", 0.5], ["Portfolio", 0.9]].map(([name, v], i) => (
                <div key={name} style={{ "--n": i, "--v": v }}>
                  <span>{name}</span><i />
                </div>
              ))}
            </div>
          </article>

          <article className="lp-row" data-reveal>
            <div>
              <FileText size={24} />
              <h3>“Can you send me an update?”</h3>
              <p>Generate a written AI summary, then download your records as a PDF or Excel report.</p>
            </div>
            <div className="lp-paper" aria-hidden="true">
              <b>Monthly report</b>
              {["Highlights", "Accomplishments", "Next steps"].map((t, i) => (
                <div key={t} style={{ "--n": i }}>
                  <span>{t}</span><i /><i />
                </div>
              ))}
            </div>
          </article>
        </section>

        <HowItWorks />

        <section className="section-wrap lp-about" id="about">
          <header className="lp-head">
            <h2>Good work deserves to be remembered</h2>
            <p>
              Daily effort gets lost in scattered notes, chat messages and old
              spreadsheets. TrackFlow gives it one home. See how it fits you.
            </p>
          </header>

          <div className="lp-tabs" role="group" aria-label="Who TrackFlow is for">
            {AUDIENCES.map((a, i) => (
              <button type="button" key={a.name} aria-pressed={i === audience}
                onClick={() => setAudience(i)}>
                {a.name}
              </button>
            ))}
          </div>

          <div className="lp-who" key={who.name}>
            <p>{who.line}</p>
            <div>
              <b>Your workspaces could be</b>
              <ul>{who.spaces.map((s) => <li key={s}>{s}</li>)}</ul>
              <b>A day’s log might say</b>
              <blockquote>{who.log}</blockquote>
            </div>
          </div>
        </section>

        <section className="section-wrap lp-faq" id="faq">
          <h2>Questions, answered</h2>
          <div>
            {FAQS.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section-wrap lp-cta" id="contact">
          <h2>What did you work on today?</h2>
          <p>Create one workspace and add your first entry.</p>
          <button className="button lp-cta-button" onClick={() => openAuth("signup")}>
            Get started with TrackFlow <ArrowRight size={17} />
          </button>
        </section>

      </main>

      <footer className="site-footer">
        <div className="section-wrap">

          <div className="footer-main">

            <div className="footer-brand-col">
              <a className="brand footer-brand" href="#home">
                <span className="brand-mark">
                  <Layers3 size={20} />
                </span>
                <span>track<span>flow</span></span>
              </a>

              <p>
                A little more clarity in every day.<br />
                A better view of everything you do.
              </p>
            </div>

            <div className="footer-col">
              <b>Explore</b>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
              <a href="#about">About us</a>
              <a href="#faq">Questions</a>
            </div>

            <div className="footer-col">
              <b>Workspace</b>

              <button
                type="button"
                className="link-button"
                onClick={() => signedIn ? navigate("/dashboard/calendar") : openAuth("login")}
              >
                Calendar
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => signedIn ? navigate("/dashboard/projects") : openAuth("login")}
              >
                Projects & tasks
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => signedIn ? navigate("/dashboard/reports") : openAuth("login")}
              >
                Reports
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => signedIn ? navigate("/dashboard/analytics") : openAuth("login")}
              >
                Analytics
              </button>
            </div>

            <div className="footer-col footer-contact">
              <b>Get in touch</b>

              <a href="mailto:hellotrackflow@gmail.com">
                hellotrackflow@gmail.com
              </a>

              <span>
                Have a question or an idea?<br />
                We'd love to hear from you.
              </span>

              <a
                className="footer-contact-link"
                href="mailto:hellotrackflow@gmail.com"
              >
                Send us a message <ArrowUpRight size={14} />
              </a>
            </div>

          </div>

          <div className="footer-bottom">

            <span>© 2026 TrackFlow. All rights reserved.</span>

            <div>
              <button
                type="button"
                className="link-button"
                onClick={() => navigate("/privacy")}
              >
                Privacy
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => navigate("/terms")}
              >
                Terms
              </button>

              <a href="#home">Back to top ↑</a>
            </div>

            <span className="footer-made">
              Made for everyday progress
            </span>

          </div>

        </div>
      </footer>

    </>
  );
}

export default LandingPage;