
import React, {
  useState,
  useEffect,
  useRef
} from "react";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import {
  TermsAndConditions,
  PrivacyPolicy
} from "./pages/LegalPages";

import EmailVerification from "./pages/EmailVerification";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Layers3,
  X
} from "lucide-react";

import WorkspaceDetails from "./pages/WorkspaceDetails";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import ProjectDetails from "./pages/ProjectDetails";
import WorkspaceOverview from "./pages/WorkspaceOverview";

import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

import DashboardLayout from "./components/DashboardLayout";

import Workspaces from "./pages/Workspaces";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import MonthlyReport from "./pages/MonthlyReport";
import DailyLogs from "./pages/DailyLogs";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import {
  ToastProvider,
  useToast
} from "./components/notifications/ToastContext";

import "./pages/dashboard.css";

import {
  API_BASE_URL,
  SESSION_HINT_KEY,
  hasSessionHint,
  refreshAccessToken,
  startSession,
  clearSession,
  logoutSession
} from "./api/api";


// Pages that never need to wait for the session to be restored.
const PUBLIC_PATHS = [
  "/terms",
  "/privacy",
  "/forgot-password",
  "/reset-password",
  "/verify-email"
];



// ==========================================
// MAIN APPLICATION
// ==========================================

function AppContent() {

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [signedIn, setSignedIn] = useState(
    () => Boolean(sessionStorage.getItem("token"))
  );

  const [authOpen, setAuthOpen] = useState(false);
  const { pathname: authPath } = useLocation();

  // Close the login popup whenever the page changes
  useEffect(() => setAuthOpen(false), [authPath]);
  const [authMode, setAuthMode] = useState("login");

  const { showToast } = useToast();


  // Listen for user updates
  useEffect(() => {

    const handleUserUpdate = (event) => {

      const updatedUser = event.detail;

      sessionStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      setCurrentUser(updatedUser);
    };

    window.addEventListener(
      "trackflow:user-updated",
      handleUserUpdate
    );

    return () => {
      window.removeEventListener(
        "trackflow:user-updated",
        handleUserUpdate
      );
    };

  }, []);


  // "checking" while the session is restored, "offline" if the server cannot be reached.
  const [authStatus, setAuthStatus] = useState(() =>
    !sessionStorage.getItem("token") &&
    (hasSessionHint() || window.location.pathname.startsWith("/dashboard"))
      ? "checking"
      : "ready"
  );

  const [restoreAttempt, setRestoreAttempt] = useState(0);


  // Keep React state in step with the session, including changes from other tabs.
  useEffect(() => {
    const signIn = (user) => {
      setCurrentUser(user);
      setSignedIn(true);
    };
    const signOut = () => {
      setCurrentUser(null);
      setSignedIn(false);
    };

    const handleRefreshed = (event) => signIn(event.detail);
    const handleStorage = (event) => {
      if (event.key !== SESSION_HINT_KEY) return;
      if (event.newValue === null) {
        clearSession();
        signOut();
      } else {
        refreshAccessToken().catch(() => {});
      }
    };

    window.addEventListener("trackflow:session-refreshed", handleRefreshed);
    window.addEventListener("trackflow:session-expired", signOut);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("trackflow:session-refreshed", handleRefreshed);
      window.removeEventListener("trackflow:session-expired", signOut);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);


  // Restore the session from the HttpOnly refresh cookie on every app load.
  // Retries while the server is waking up; only a 401/403 signs the user out.
  useEffect(() => {
    let active = true;
    let timer;
    const delays = [1500, 4000, 8000];

    const restore = async (attempt) => {
      try {
        await refreshAccessToken();
        if (active) setAuthStatus("ready");
      } catch (error) {
        if (!active) return;

        if (error.status === 401 || error.status === 403) {
          setAuthStatus("ready");
        } else if (attempt < delays.length) {
          timer = setTimeout(() => restore(attempt + 1), delays[attempt]);
        } else {
          setAuthStatus((status) => (status === "checking" ? "offline" : status));
        }
      }
    };

    restore(0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [restoreAttempt]);

  const isPublicPath = PUBLIC_PATHS.includes(authPath);
  const waitingForSession = authStatus === "checking" && !isPublicPath;

  // ==========================================
  // PRELOADER
  // ==========================================

  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [phase, setPhase] = useState(
    reduce ? "done" : "loading"
  );

  const ready = phase !== "loading";


  useEffect(() => {

    document.documentElement.classList.toggle(
      "tf-loading",
      phase === "loading" && authStatus !== "offline"
    );

  }, [phase, authStatus]);


  useEffect(() => {

    if (phase !== "loading" || waitingForSession) return;

    const t0 = performance.now();
    let t1;

    const fonts =
      document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();

    const cap = new Promise((resolve) =>
      setTimeout(resolve, 2000)
    );

    Promise.race([fonts, cap]).then(() => {

      t1 = setTimeout(
        () => setPhase("ready"),
        Math.max(0, 1100 - (performance.now() - t0))
      );

    });

    return () => clearTimeout(t1);

  }, [waitingForSession]);


  useEffect(() => {

    if (phase !== "ready") return;

    const timer = setTimeout(
      () => setPhase("done"),
      700
    );

    return () => clearTimeout(timer);

  }, [phase]);


  // ==========================================
  // AUTHENTICATION MODAL
  // ==========================================

  const openAuth = (mode) => {

    setAuthMode(mode);
    setAuthOpen(true);

  };


  useEffect(() => {

    const onKey = (event) => {

      if (event.key === "Escape") {
        setAuthOpen(false);
      }

    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };

  }, []);


  useEffect(() => {

    document.body.style.overflow = authOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };

  }, [authOpen]);


  // ==========================================
  // LOGIN AND REGISTRATION
  // ==========================================

  const handleAuth = async (user) => {

    try {

      const isLogin = authMode === "login";

      const endpoint = isLogin
        ? `${API_BASE_URL}/api/auth/login`
        : `${API_BASE_URL}/api/auth/register`;


      const requestBody = isLogin
        ? {
            email: user.email,
            password: user.password
          }
        : {
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
            phone: user.phone,
            userType: user.user_type.toUpperCase(),
            jobTitle: user.job_title,
            organization: user.organization,
            password: user.password,
            termsAccepted: user.termsAccepted
          };


      const response = await fetch(endpoint, {

        method: "POST",
        credentials: "include",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify(requestBody)

      });


      // Read server response
      const responseText = await response.text();

      let data = {};

      if (responseText) {

        try {

          data = JSON.parse(responseText);

        } catch {

          throw new Error(
            "Server returned an invalid response. Please check the backend."
          );

        }

      }


      if (!response.ok) {

        throw new Error(
          data.error ||
          data.message ||
          "Authentication failed."
        );

      }


      // ======================================
      // REGISTRATION SUCCESS
      // ======================================

      if (!isLogin) {

        setAuthOpen(false);

        showToast(
          data.message ||
          "Account created! Please check your email to verify your account.",
          "success"
        );

        return;

      }


      // ======================================
      // LOGIN SUCCESS
      // ======================================

      if (!data.token || !data.user) {

        throw new Error(
          "Login response is missing authentication details."
        );

      }


      startSession(data);

      setAuthStatus("ready");

      setCurrentUser(data.user);

      setSignedIn(true);

      setAuthOpen(false);

      showToast(
        `Welcome back, ${data.user.firstName}!`,
        "success"
      );


    } catch (error) {

      console.error("Authentication error:", error);

      showToast(
        error.message || "Something went wrong.",
        "error"
      );

    }

  };


  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = async () => {

    try {
      await logoutSession();
      setCurrentUser(null);
      setSignedIn(false);
      showToast("You have been logged out.", "success");
    } catch (error) {
      console.error("Logout request failed:", error);
      // The refresh cookie is still valid, so do not pretend to be logged out.
      showToast("Couldn't log out. Check your connection and try again.", "error");
    }

  };


  // ==========================================
  // APPLICATION UI
  // ==========================================

  return (

    <div
      className={`app-shell ${
        ready ? "is-ready" : "is-loading"
      }`}
    >

      {/* PRELOADER */}

      {(phase !== "done" || waitingForSession) && authStatus !== "offline" && (

        <div
          className={`preloader ${
            phase === "ready" ? "leaving" : ""
          }`}
          aria-hidden="true"
        >

          <div className="preloader-inner">

            <div className="brand">

              <span className="brand-mark">

                <Layers3
                  size={24}
                  strokeWidth={2.5}
                />

              </span>

              <span>
                track<span>flow</span>
              </span>

            </div>

            <div className="preloader-line">
              <i></i>
            </div>

          </div>

        </div>

      )}


      {/* SERVER UNREACHABLE WHILE RESTORING THE SESSION */}

      {authStatus === "offline" && !isPublicPath && (

        <div className="preloader" role="alert">

          <div className="preloader-inner" style={{ textAlign: "center", padding: 24 }}>

            <p>We couldn't reach TrackFlow. You have not been logged out.</p>

            <button
              className="button button-primary"
              onClick={() => {
                setAuthStatus("checking");
                setRestoreAttempt((count) => count + 1);
              }}
            >
              Try again
            </button>

          </div>

        </div>

      )}


      {/* APPLICATION ROUTES */}

      {(authStatus === "ready" || isPublicPath) && (

      <Routes>

        {/* PUBLIC LEGAL PAGES */}

        <Route
          path="/terms"
          element={<TermsAndConditions />}
        />

        <Route
          path="/privacy"
          element={<PrivacyPolicy />}
        />


        {/* PASSWORD MANAGEMENT */}

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />


        {/* EMAIL VERIFICATION */}

        <Route
          path="/verify-email"
          element={<EmailVerification />}
        />


        {/* PROTECTED DASHBOARD */}

        <Route
          path="/dashboard"
          element={
            signedIn ? (

              <DashboardLayout
                user={currentUser}
                logout={logout}
              />

            ) : (

              <Navigate to="/" replace />

            )
          }
        >

          <Route
            index
            element={<Dashboard />}
          />


          {/* WORKSPACES */}

          <Route
            path="workspaces"
            element={<Workspaces />}
          />

          <Route
            path="workspaces/:workspaceId"
            element={<WorkspaceDetails />}
          >

            <Route
              index
              element={<WorkspaceOverview />}
            />

            <Route
              path="projects"
              element={<Projects />}
            />

            <Route
              path="projects/:projectId"
              element={<ProjectDetails />}
            />

            <Route
              path="daily-logs"
              element={<DailyLogs />}
            />

            <Route
              path="reports"
              element={<MonthlyReport />}
            />

          </Route>


          {/* MAIN NAVIGATION */}

          <Route
            path="projects"
            element={<Projects />}
          />

          <Route
            path="projects/:projectId"
            element={<ProjectDetails />}
          />

          <Route
            path="tasks"
            element={<Tasks />}
          />

          <Route
            path="daily-logs"
            element={<DailyLogs />}
          />

          <Route
            path="calendar"
            element={<Calendar />}
          />

          <Route
            path="analytics"
            element={<Analytics />}
          />

          <Route
            path="reports"
            element={<Reports />}
          />

          <Route
            path="settings"
            element={<Settings />}
          />

        </Route>


        {/* LANDING PAGE AND FALLBACK */}

        <Route
          path="*"
          element={

            signedIn ? (

              <Navigate to="/dashboard" replace />

            ) : (

              <LandingPage
                openAuth={openAuth}
                showToast={showToast}
                signedIn={signedIn}
                logout={logout}
                ready={ready}
              />

            )
          }
        />

      </Routes>

      )}


      {/* ======================================
          AUTHENTICATION MODAL
      ====================================== */}

      {authOpen && (

        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {

            if (event.target === event.currentTarget) {
              setAuthOpen(false);
            }

          }}
        >

          <div
            className={`auth-modal ${
              authMode === "signup"
                ? "auth-modal-wide"
                : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
          >

            <button
              className="modal-close"
              aria-label="Close"
              onClick={() => setAuthOpen(false)}
            >
              <X size={19} />
            </button>


            <div className="modal-logo">

              <span className="brand-mark">
                <Layers3 size={19} />
              </span>

            </div>


            <div className="eyebrow">
              WELCOME TO TRACKFLOW
            </div>


            <h2 id="auth-title">

              {authMode === "login"
                ? "Welcome back"
                : "Start your journey"}

            </h2>


            <p>

              {authMode === "login"
                ? "Log in to pick up where you left off."
                : "Create an account and give your progress a home."}

            </p>


            <AuthForm
              key={authMode}
              mode={authMode}
              onSubmit={handleAuth}
            />


            <div className="auth-switch">

              {authMode === "login"
                ? "New to TrackFlow?"
                : "Already have an account?"}

              {" "}

              <button
                onClick={() => {

                  setAuthMode(
                    authMode === "login"
                      ? "signup"
                      : "login"
                  );

                }}
              >

                {authMode === "login"
                  ? "Create an account"
                  : "Log in"}

              </button>

            </div>


            <small className="demo-note">
              Secure authentication powered by TrackFlow.
            </small>

          </div>

        </div>

      )}

    </div>

  );

}


// ==========================================
// REGISTRATION USER TYPES
// ==========================================

const USER_TYPES = [

  ["student", "Student"],
  ["freelancer", "Freelancer"],
  ["employee", "Employee"],
  ["software engineer", "Software engineer"],
  ["dentist", "Dentist"]

];


// ==========================================
// AUTHENTICATION FORM
// ==========================================

function AuthForm({ mode, onSubmit }) {
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const busyRef = useRef(false);

  // After a few seconds, say why it is still working.
  useEffect(() => {
    if (!busy) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [busy]);


  const signup = mode === "signup";

  const [v, setV] = useState({

    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    user_type: "",
    job_title: "",
    organization: "",
    password: "",
    termsAccepted: false

  });

  const [err, setErr] = useState({});

  const [show, setShow] = useState(false);

  const first = useRef(null);


  useEffect(() => {

    first.current?.focus();

  }, []);


  const set = (key) => (event) => {

    setV({
      ...v,
      [key]: event.target.value
    });

  };


  // FORM VALIDATION

  const submit = async (event) => {

    event.preventDefault();
    if (busyRef.current) return;

    const errors = {};


    if (signup && !v.first_name.trim()) {

      errors.first_name = "Enter your first name.";

    }


    if (signup && !v.last_name.trim()) {

      errors.last_name = "Enter your last name.";

    }


    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
        v.email.trim()
      )
    ) {

      errors.email =
        "Enter a valid email, like you@example.com.";

    }


    const digits = v.phone.replace(/\D/g, "").length;

    if (
      signup &&
      v.phone.trim() &&
      (digits < 7 || digits > 15)
    ) {

      errors.phone =
        "Enter a valid phone number, like +91 98765 43210.";

    }


    if (signup && !v.user_type) {

      errors.user_type =
        "Choose the option that describes you best.";

    }


    if (v.password.length < 8) {

      errors.password =
        "Use at least 8 characters.";

    }


    if (signup && !v.termsAccepted) {

      errors.termsAccepted =
        "Please accept the Terms & Conditions and Privacy Policy.";

    }


    setErr(errors);

    if (Object.keys(errors).length) return;


    busyRef.current = true;
    setBusy(true);
    try {
      await onSubmit(

      signup
        ? {

            first_name: v.first_name.trim(),
            last_name: v.last_name.trim(),
            email: v.email.trim(),
            phone: v.phone.trim() || null,
            user_type: v.user_type,
            job_title: v.job_title.trim() || null,
            organization: v.organization.trim() || null,
            password: v.password,
            termsAccepted: v.termsAccepted

          }
        : {

            email: v.email.trim(),
            password: v.password

          }

    );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }

  };


  // FIELD HELPER

  const field = (key, label, input) => (

    <label>

      {label}

      {input}

      {err[key] && (

        <span
          className="field-error"
          id={`err-${key}`}
          role="alert"
        >
          {err[key]}
        </span>

      )}

    </label>

  );


  const common = (key) => ({

    value: v[key],

    onChange: set(key),

    "aria-invalid": !!err[key],

    "aria-describedby": err[key]
      ? `err-${key}`
      : undefined

  });


  // FORM UI

  return (

    <form
      onSubmit={submit}
      noValidate
    >

      {/* FIRST AND LAST NAME */}

      {signup && (

        <div className="field-row">

          {field(

            "first_name",

            "First name",

            <input
              ref={first}
              autoComplete="given-name"
              placeholder="Alex"
              {...common("first_name")}
            />

          )}


          {field(

            "last_name",

            "Last name",

            <input
              autoComplete="family-name"
              placeholder="Morgan"
              {...common("last_name")}
            />

          )}

        </div>

      )}


      {/* EMAIL */}

      {field(

        "email",

        "Email address",

        <input
          ref={signup ? null : first}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...common("email")}
        />

      )}


      {/* PHONE */}

      {signup && field(

        "phone",

        "Phone (optional)",

        <input
          type="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          {...common("phone")}
        />

      )}


      {/* USER TYPE AND JOB TITLE */}

      {signup && (

        <div className="field-row">

          {field(

            "user_type",

            "I am a",

            <select {...common("user_type")}>

              <option value="" disabled>
                Select one
              </option>

              {USER_TYPES.map(([value, label]) => (

                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>

              ))}

            </select>

          )}


          {field(

            "job_title",

            "Job title (optional)",

            <input
              autoComplete="organization-title"
              placeholder="e.g. Project coordinator"
              {...common("job_title")}
            />

          )}

        </div>

      )}


      {/* ORGANIZATION */}

      {signup && field(

        "organization",

        "Organization (optional)",

        <input
          autoComplete="organization"
          placeholder="Company or college"
          {...common("organization")}
        />

      )}


      {/* PASSWORD */}

      {field(

        "password",

        "Password",

        <span className="password-wrap">

          <input
            type={show ? "text" : "password"}
            autoComplete={
              signup
                ? "new-password"
                : "current-password"
            }
            placeholder="At least 8 characters"
            {...common("password")}
          />

          <button
            type="button"
            className="show-pass"
            aria-label={
              show ? "Hide password" : "Show password"
            }
            onClick={() => setShow(!show)}
          >

            {show
              ? <EyeOff size={17} />
              : <Eye size={17} />}

          </button>

        </span>

      )}


      {/* FORGOT PASSWORD */}

      {!signup && (

        <div className="forgot-password-row">

          <Link to="/forgot-password">
            Forgot password?
          </Link>

        </div>

      )}


      {/* TERMS AND PRIVACY ACCEPTANCE */}

      {signup && (

        <label className="terms-checkbox">

          <input
            type="checkbox"
            checked={v.termsAccepted}
            onChange={(event) => {

              setV({
                ...v,
                termsAccepted: event.target.checked
              });

            }}
            aria-invalid={!!err.termsAccepted}
            aria-describedby={
              err.termsAccepted
                ? "err-termsAccepted"
                : undefined
            }
          />


          <span>

            I agree to the{" "}

            <Link
              to="/terms"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms & Conditions
            </Link>

            {" "}and{" "}

            <Link
              to="/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </Link>.

          </span>


          {err.termsAccepted && (

            <span
              className="field-error"
              id="err-termsAccepted"
              role="alert"
            >
              {err.termsAccepted}
            </span>

          )}

        </label>

      )}


      {/* SUBMIT BUTTON */}

      <button
        className="button button-primary auth-submit"
        type="submit"
        disabled={busy}
        aria-busy={busy}
      >
        {busy ? (
          <>
            <span className="tf-spinner" aria-hidden="true" />
            {signup ? "Creating your account..." : "Logging you in..."}
          </>
        ) : (
          <>
            {signup ? "Create account" : "Log in"}
            <ArrowRight size={16} />
          </>
        )}
      </button>

      {busy && (
        <p className="auth-wait" role="status">
          <span className="auth-wait-bar" aria-hidden="true" />
          {slow
            ? "The server is taking a little longer. Please keep this window open."
            : "Please wait, this can take a few seconds."}
        </p>
      )}

    </form>

  );

}


// ==========================================
// GLOBAL APPLICATION WRAPPER
// ==========================================

function App() {

  return (

    <ToastProvider>
      <AppContent />
    </ToastProvider>

  );

}

export default App;
