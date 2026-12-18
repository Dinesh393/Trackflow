import React, {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext
} from "react";

import {
  ArrowRight, ArrowUpRight, CalendarDays, Check,
  ChevronLeft, ChevronRight, ClipboardList,
  FileSpreadsheet, FileText, FolderKanban, Layers3,
  Menu, Sparkles, Target, Users, X, BarChart3, Play
} from "lucide-react";

const ReadyContext = createContext(false);

const fmt = (v) => {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? r : r.toFixed(1);
};

function useInView(ref, enabled = true, options) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!enabled || seen) return;

    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }

    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSeen(true);
        io.disconnect();
      }
    }, options || {
      threshold: 0.15,
      rootMargin: "0px 0px -6% 0px"
    });

    io.observe(el);

    return () => io.disconnect();
  }, [enabled, seen, ref]);

  return seen;
}

function useCountUp(target, active, duration = 800, delay = 0) {
  const [val, setVal] = useState(0);
  const from = useRef(0);
  const first = useRef(true);

  useEffect(() => {
    if (!active) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      setVal(target);
      return;
    }

    const wait = first.current ? delay : 0;
    first.current = false;

    let raf, timer;

    const run = () => {
      const start = performance.now();
      const a = from.current;

      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const v = a + (target - a) * (1 - Math.pow(1 - p, 3));

        from.current = v;
        setVal(p === 1 ? target : v);

        if (p < 1) {
          raf = requestAnimationFrame(tick);
        }
      };

      raf = requestAnimationFrame(tick);
    };

    timer = setTimeout(run, wait);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, active, duration, delay]);

  return val;
}

function Reveal({
  as: Tag = "div",
  delay = 0,
  className = "",
  children,
  ...rest
}) {
  const ready = useContext(ReadyContext);
  const ref = useRef(null);
  const shown = useInView(ref, ready);

  return (
    <Tag
      ref={ref}
      className={`reveal ${shown ? "in-view" : ""} ${className}`}
      style={{ "--d": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

function ProgressPreview() {
  const ready = useContext(ReadyContext);
  const ref = useRef(null);

  const seen = useInView(ref, ready, { threshold: 0.6 });
  const pct = useCountUp(78, seen, 1100, 250);

  return (
    <div
      className={`progress-preview ${seen ? "in-view" : ""}`}
      ref={ref}
    >
      <div>
        <span>Project progress</span>
        <b>{Math.round(pct)}%</b>
      </div>

      <div className="progress-track">
        <i></i>
      </div>

      <small>Moving in the right direction</small>
    </div>
  );
}

function Ledger({ greeting, todayLabel }) {
  const ready = useContext(ReadyContext);

  const [intro, setIntro] = useState(true);

  useEffect(() => {
    if (!ready) return;

    const t = setTimeout(() => setIntro(false), 2600);

    return () => clearTimeout(t);
  }, [ready]);

  const [rows, setRows] = useState([
    {
      t: "09:00",
      title: "Project planning and review",
      tag: "Product launch",
      h: 1.5,
      done: true
    },
    {
      t: "11:30",
      title: "Site inspection",
      tag: "Solar installation",
      h: 2.5,
      done: true
    },
    {
      t: "14:15",
      title: "Progress update for the team",
      tag: "Company work",
      h: 1,
      done: true
    },
    {
      t: "16:00",
      title: "Draft the monthly report",
      tag: "Reports",
      h: 1.5,
      done: false
    }
  ]);

  const total = rows
    .filter((r) => r.done)
    .reduce((s, r) => s + r.h, 0);

  const shown = useCountUp(total, ready, 900, 1150);

  const toggle = (i) => {
    setRows(rows.map((r, j) =>
      j === i ? { ...r, done: !r.done } : r
    ));
  };

  return (
    <div
      className="hero-visual rise"
      style={{ "--d": "260ms" }}
    >
      <div className="ledger" aria-label="Daily log preview">

        <div className="ledger-head">
          <div>
            <small>{greeting}, Alex</small>
            <b>{todayLabel}</b>
          </div>
          <span>Tap an entry to log it</span>
        </div>

        {rows.map((r, i) => (
          <button
            type="button"
            key={r.t}
            style={{ "--d": `${560 + i * 110}ms` }}
            className={`ledger-row ${r.done ? "done" : ""} ${intro ? "intro" : ""}`}
            aria-pressed={r.done}
            onClick={() => toggle(i)}
          >
            <span className="ledger-time">{r.t}</span>

            <span className="ledger-title">
              <b>{r.title}</b>
              <small>{r.tag} · {r.h}h</small>
            </span>

            <span className="ledger-check">
              <Check size={15} strokeWidth={3} />
            </span>
          </button>
        ))}

        <div className="ledger-total" aria-live="polite">
          <span>Logged today</span>
          <b>{fmt(shown)}h</b>
        </div>

      </div>
    </div>
  );
}

function MiniCalendar() {
  const today = new Date();

  const [view, setView] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [sel, setSel] = useState(today.getDate());

  const y = view.getFullYear();
  const m = view.getMonth();

  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = new Date(y, m + 1, 0).getDate();

  const isToday = (d) =>
    d === today.getDate() &&
    m === today.getMonth() &&
    y === today.getFullYear();

  const hasEntry = (d) =>
    (d * 7 + m) % 3 === 0 || isToday(d);

  const shift = (n) => {
    setView(new Date(y, m + n, 1));
    setSel(1);
  };

  const cells = [
    ...Array(lead).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1)
  ];

  const label = (d) =>
    new Date(y, m, d).toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

  return (
    <div className="mini-calendar">

      <div className="mini-calendar-head">
        <b>
          {view.toLocaleString("en-GB", {
            month: "long",
            year: "numeric"
          })}
        </b>

        <span>
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shift(-1)}
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            aria-label="Next month"
            onClick={() => shift(1)}
          >
            <ChevronRight size={16} />
          </button>
        </span>
      </div>

      <div className="calendar-days" aria-hidden="true">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>

      <div className="calendar-dates" key={`${y}-${m}`}>
        {cells.map((d, i) =>
          d ? (
            <button
              type="button"
              key={i}
              aria-pressed={d === sel}
              aria-label={label(d)}
              className={`${hasEntry(d) ? "has-entry" : ""} ${d === sel ? "selected" : ""}`}
              onClick={() => setSel(d)}
            >
              {d}
            </button>
          ) : (
            <span key={i} />
          )
        )}
      </div>

      <p className="calendar-note" aria-live="polite">
        {hasEntry(sel) ? "3 activities logged" : "Nothing logged yet"}
        {" · "}
        {label(sel)}
      </p>

    </div>
  );
}

function LandingPage({
  openAuth,
  showToast,
  signedIn,
  logout,
  ready
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const now = new Date();
  const hour = now.getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 18
        ? "Good afternoon"
        : "Good evening";

  const todayLabel = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  const navItems = [
    ["Features", "#features"],
    ["How it works", "#how-it-works"],
    ["About", "#about"],
    ["Pages", "#pages"]
  ];

  return (
    <ReadyContext.Provider value={ready}>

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

      <main id="main">

        <div className="night">

          <section className="hero section-wrap" id="home">

            <div className="hero-copy">

              <div className="eyebrow rise" style={{ "--d": "120ms" }}>
                <span className="eyebrow-dot"></span>
                Your day, in focus
              </div>

              <h1 className="rise" style={{ "--d": "220ms" }}>
                Make every day<br />
                <span>count.</span>
              </h1>

              <p className="hero-description rise" style={{ "--d": "420ms" }}>
                Bring your work, projects and plans into one clear space.
                Track what you do each day and turn your progress into reports
                you’re proud to share.
              </p>

              <div className="hero-actions rise" style={{ "--d": "540ms" }}>
                <button
                  className="button button-primary"
                  onClick={() => openAuth("signup")}
                >
                  Start tracking for free <ArrowRight size={17} />
                </button>

                <a className="button button-light" href="#how-it-works">
                  See how it works
                  <span className="play-icon">
                    <Play size={10} fill="currentColor" />
                  </span>
                </a>
              </div>

              <div className="hero-proof rise" style={{ "--d": "660ms" }}>
                <div className="avatar-stack">
                  <span>JD</span>
                  <span>AM</span>
                  <span>SK</span>
                  <span>+</span>
                </div>

                <div>
                  <strong>One space for all your progress</strong>
                  <small>For teams, students and independent doers</small>
                </div>
              </div>

            </div>

            <Ledger greeting={greeting} todayLabel={todayLabel} />

          </section>

          <section className="trust-strip rise" style={{ "--d": "800ms" }}>
            <div className="section-wrap trust-inner">
              <span>MADE FOR THE WAY YOU WORK</span>

              <div>
                <span><Users size={17} /> Professionals</span>
                <span><Target size={17} /> Project teams</span>
                <span><ClipboardList size={17} /> Students</span>
                <span><Sparkles size={17} /> Independent creators</span>
              </div>
            </div>
          </section>

        </div>

        <section className="section-wrap features-section" id="features">

          <Reveal className="section-heading">
            <div className="eyebrow">LESS SCATTER. MORE CLARITY.</div>

            <h2>
              Everything you need to<br />
              <span>move work forward.</span>
            </h2>

            <p>
              From the first note of the day to the final monthly report,
              keep the details together and the bigger picture in sight.
            </p>
          </Reveal>

          <div className="feature-grid">

            <Reveal as="article" className="feature-card feature-large">
              <div className="feature-icon icon-lavender">
                <CalendarDays size={22} />
              </div>

              <h3>Your work, date by date</h3>

              <p>
                Choose a date on your calendar, add multiple activities
                and revisit exactly what happened on any day.
              </p>

              <MiniCalendar />
            </Reveal>

            <Reveal as="article" className="feature-card" delay={80}>
              <div className="feature-icon icon-mint">
                <FolderKanban size={22} />
              </div>

              <h3>Workspaces & projects</h3>

              <p>
                Keep company work, personal goals and learning in separate
                spaces. Organize each with its own projects.
              </p>

              <div className="workspace-pills">
                <span>Company work</span>
                <span>Personal</span>
                <span>Learning</span>
              </div>
            </Reveal>

            <Reveal as="article" className="feature-card" delay={160}>
              <div className="feature-icon icon-peach">
                <FileText size={22} />
              </div>

              <h3>Reports that tell the story</h3>

              <p>
                Turn your daily entries into clear monthly summaries.
                Export professional PDF and Excel reports.
              </p>

              <div className="export-preview">
                <span><FileText size={18} /> Monthly report.pdf</span>
                <span><FileSpreadsheet size={18} /> Activity log.xlsx</span>
              </div>
            </Reveal>

            <Reveal as="article" className="feature-card" delay={240}>
              <div className="feature-icon icon-blue">
                <BarChart3 size={22} />
              </div>

              <h3>See your progress</h3>

              <p>
                Understand completed work, pending tasks and activity
                trends without digging through old notes.
              </p>

              <ProgressPreview />
            </Reveal>

          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-wrap how-inner">

            <Reveal className="section-heading align-left">
              <div className="eyebrow">A SIMPLE DAILY ROUTINE</div>

              <h2>
                Capture today.<br />
                <span>Understand your progress.</span>
              </h2>

              <p>
                No complicated process. Just a clear place to record
                what matters.
              </p>
            </Reveal>

            <div className="steps">

              <Reveal className="step" delay={0}>
                <div className="step-number">01</div>

                <div>
                  <h3>Create your workspace</h3>
                  <p>
                    Set up a space for your job, a project, personal goals
                    or your studies.
                  </p>
                </div>

                <span className="step-symbol">
                  <Layers3 size={21} />
                </span>
              </Reveal>

              <Reveal className="step" delay={90}>
                <div className="step-number">02</div>

                <div>
                  <h3>Select a date and add your work</h3>
                  <p>
                    Record activities, progress, time, challenges and
                    what you plan to do next.
                  </p>
                </div>

                <span className="step-symbol">
                  <CalendarDays size={21} />
                </span>
              </Reveal>

              <Reveal className="step" delay={180}>
                <div className="step-number">03</div>

                <div>
                  <h3>Review and export your report</h3>
                  <p>
                    Filter by workspace, project or date range, then
                    export your report.
                  </p>
                </div>

                <span className="step-symbol">
                  <FileSpreadsheet size={21} />
                </span>
              </Reveal>

            </div>
          </div>
        </section>

        <section className="section-wrap about-section" id="about">

          <div className="about-art">

            <div className="about-orbit orbit-one"></div>
            <div className="about-orbit orbit-two"></div>

            <div className="about-center">
              <Layers3 size={34} />
              <b>trackflow</b>
              <small>Make every day count</small>
            </div>

            <span className="orbit-tag tag-one">
              <CalendarDays size={15} /> Daily logs
            </span>

            <span className="orbit-tag tag-two">
              <FolderKanban size={15} /> Projects
            </span>

            <span className="orbit-tag tag-three">
              <FileText size={15} /> Reports
            </span>

          </div>

          <Reveal className="about-copy">
            <div className="eyebrow">A LITTLE ABOUT TRACKFLOW</div>

            <h2>
              Good work deserves<br />
              <span>to be remembered.</span>
            </h2>

            <p>
              TrackFlow is designed around a simple idea: your daily effort
              should never disappear into scattered notes, forgotten updates
              or disconnected spreadsheets.
            </p>

            <p>
              Whether you're managing projects at work, learning a new skill
              or keeping personal goals on track, TrackFlow gives your
              progress one organized home.
            </p>

            <a href="#pages" className="inline-link">
              Explore what you can do <ArrowRight size={16} />
            </a>
          </Reveal>

        </section>

        <section className="pages-section" id="pages">
          <div className="section-wrap">

            <Reveal className="section-heading">
              <div className="eyebrow">ONE PLATFORM, CONNECTED PAGES</div>

              <h2>
                Everything has<br />
                <span>its own place.</span>
              </h2>

              <p>
                A quick look at the spaces that make up your TrackFlow
                experience.
              </p>
            </Reveal>

            <div className="page-grid">
              {[
                [CalendarDays, "Calendar", "Browse days, view entries and add work to a specific date.", "#calendar"],
                [Layers3, "Workspaces", "Separate professional, personal and learning activities.", "#workspaces"],
                [FolderKanban, "Projects & tasks", "Organize projects, priorities and pending work.", "#projects"],
                [ClipboardList, "Daily reports", "Record activities, progress, resources and next steps.", "#daily-reports"],
                [BarChart3, "Analytics", "See activity summaries and progress over time.", "#analytics"],
                [FileSpreadsheet, "Report exports", "Generate monthly and custom-range PDF or Excel reports.", "#reports"]
              ].map(([Icon, title, desc, href], i) => (
                <Reveal
                  as="button"
                  type="button"
                  className="page-card"
                  key={title}
                  delay={(i % 3) * 80}
                  onClick={() => showToast(`${title} is coming soon. This homepage previews it.`)}
                >
                  <span className="page-icon">
                    <Icon size={20} />
                  </span>

                  <h3>{title}</h3>
                  <p>{desc}</p>

                  <span className="chip">Coming soon</span>

                  <span className="page-arrow">
                    <ArrowUpRight size={17} />
                  </span>
                </Reveal>
              ))}
            </div>

          </div>
        </section>

        <section className="section-wrap faq" id="faq">

          <Reveal as="h2">Questions, answered.</Reveal>

          <Reveal className="faq-list" delay={80}>
            {[
              [
                "What can I track in TrackFlow?",
                "Daily activities, progress, time, challenges and next steps, grouped by workspace and project."
              ],
              [
                "Can I keep work and personal goals apart?",
                "Yes. Each workspace has its own projects, so company work, personal goals and learning never mix."
              ],
              [
                "How do reports work?",
                "Pick a workspace, project or date range and export it as a PDF or Excel report."
              ],
              [
                "Is this the full app?",
                "The homepage is a preview of TrackFlow. Sign-in and registration are connected to the backend. The remaining app pages are being developed."
              ]
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </Reveal>

        </section>

        <section className="cta-section section-wrap" id="contact">

          <Reveal className="cta-card">

            <Sparkles className="cta-spark spark-a" size={28} aria-hidden="true" />
            <Sparkles className="cta-spark spark-b" size={24} aria-hidden="true" />

            <div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div>

            <h2>
              Make your progress<br />
              impossible to miss.
            </h2>

            <p>
              Start with one workspace. Add today's work. Build a clearer
              picture, one day at a time.
            </p>

            <button
              className="button button-white"
              onClick={() => openAuth("signup")}
            >
              Get started with TrackFlow <ArrowRight size={17} />
            </button>

            <small>
              Simple daily tracking. Clear monthly reporting.
            </small>

          </Reveal>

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
              <a href="#pages">Platform pages</a>
              <a href="#about">About us</a>
            </div>

            <div className="footer-col">
              <b>Workspace</b>

              <button
                type="button"
                className="link-button"
                onClick={() => showToast("Calendar page will be available in the full app.")}
              >
                Calendar
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => showToast("Projects page will be available in the full app.")}
              >
                Projects & tasks
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => showToast("Reports page will be available in the full app.")}
              >
                Reports
              </button>

              <a href="#pages">Analytics</a>
            </div>

            <div className="footer-col footer-contact">
              <b>Get in touch</b>

              <a href="mailto:hello@trackflow.app">
                hello@trackflow.app
              </a>

              <span>
                Have a question or an idea?<br />
                We'd love to hear from you.
              </span>

              <a
                className="footer-contact-link"
                href="mailto:hello@trackflow.app"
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
                onClick={() => showToast("Privacy page will be added later.")}
              >
                Privacy
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => showToast("Terms page will be added later.")}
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

    </ReadyContext.Provider>
  );
}

export default LandingPage;