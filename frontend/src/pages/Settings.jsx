import { useEffect, useState } from "react";
import {
  UserRound,
  Palette,
  ShieldCheck,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Mail,
  Database,
  Download,
  LogOut,
  CalendarDays,
  Trash2,
} from "lucide-react";

import { useOutletContext } from "react-router-dom";
import { apiRequest, clearSession } from "../api/api";
import ConfirmDialog from "../components/notifications/ConfirmDialog";
import {
  getThemeChoice,
  getTextSize,
  setThemeChoice,
  setTextSize,
} from "../utils/appearance";
import { downloadFile, toCsv } from "../utils/exportData";
import { useToast } from "../components/notifications/ToastContext";

import "./Settings.css";

function Settings() {
  const { user } = useOutletContext() || {};
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState("profile");

  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [profile, setProfile] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    jobTitle: user?.jobTitle || "",
    organization: user?.organization || "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [theme, setTheme] = useState(getThemeChoice);
  const [textSize, setSize] = useState(getTextSize);

  const [sessionCount, setSessionCount] = useState(null);
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (activeSection !== "security") return;

    apiRequest("/api/users/sessions")
      .then((data) => setSessionCount(data?.activeSessions ?? null))
      .catch(() => setSessionCount(null));
  }, [activeSection]);

  // The server has revoked this session, so sign out here too.
  const endLocalSession = () => {
    clearSession();
    window.dispatchEvent(new Event("trackflow:session-expired"));
  };

  const handleLogoutAll = async () => {
    setLoggingOut(true);
    try {
      await apiRequest("/api/users/logout-all", { method: "POST" });
      showToast("Signed out of all devices.", "success");
      endLocalSession();
    } catch (error) {
      showToast(error.message || "Unable to sign out all devices.", "error");
      setLoggingOut(false);
      setConfirmLogoutAll(false);
    }
  };

  const handleDeleteRequest = (e) => {
    e.preventDefault();
    if (!deletePassword) {
      showToast("Enter your password to continue.", "error");
      return;
    }
    setConfirmDelete(true);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await apiRequest("/api/users/delete-account", {
        method: "POST",
        body: JSON.stringify({ password: deletePassword }),
      });
      showToast("Your account has been deleted.", "success");
      endLocalSession();
    } catch (error) {
      showToast(error.message || "Unable to delete your account.", "error");
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleExport = async (kind) => {
    setExporting(true);
    try {
      const today = new Date().toLocaleDateString("en-CA");

      if (kind === "all") {
        const [workspaces, projects, tasks, dailyLogs] = await Promise.all(
          ["/api/workspaces", "/api/projects", "/api/tasks", "/api/activities"].map((path) => apiRequest(path))
        );
        downloadFile(
          `trackflow-data-${today}.json`,
          JSON.stringify({ profile: user, workspaces, projects, tasks, dailyLogs }, null, 2),
          "application/json"
        );
      } else {
        const rows = await apiRequest(kind === "tasks" ? "/api/tasks" : "/api/activities");
        if (!rows?.length) {
          showToast("There is nothing to export yet.", "error");
          return;
        }
        downloadFile(`trackflow-${kind}-${today}.csv`, toCsv(rows), "text/csv;charset=utf-8");
      }

      showToast("Export downloaded.", "success");
    } catch (error) {
      showToast(error.message || "Unable to export your data.", "error");
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    setProfile({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      jobTitle: user?.jobTitle || "",
      organization: user?.organization || "",
    });
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update profile
  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      showToast("First name and last name are required.", "error");
      return;
    }

    setProfileSaving(true);

    try {
      const updatedUser = await apiRequest("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify({
          firstName: profile.firstName.trim(),
          lastName: profile.lastName.trim(),
          phone: profile.phone.trim(),
          jobTitle: profile.jobTitle.trim(),
          organization: profile.organization.trim(),
        }),
      });

      // Update local storage
      sessionStorage.setItem("user", JSON.stringify(updatedUser));

      // Notify App.jsx to update the authenticated user state
      window.dispatchEvent(
        new CustomEvent("trackflow:user-updated", {
          detail: updatedUser,
        })
      );

      showToast("Profile updated successfully!", "success");
    } catch (error) {
      showToast(error.message || "Unable to update profile.", "error");
    } finally {
      setProfileSaving(false);
    }
  };

  // Change password
  const handlePasswordSave = async (e) => {
    e.preventDefault();

    if (!password.currentPassword || !password.newPassword ||
        !password.confirmPassword) {
      showToast("Please fill in all password fields.", "error");
      return;
    }

    if (password.newPassword.length < 8) {
      showToast("Password must contain at least 8 characters.", "error");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      showToast("New passwords do not match.", "error");
      return;
    }

    if (password.currentPassword === password.newPassword) {
      showToast("New password must be different.", "error");
      return;
    }

    setPasswordSaving(true);

    try {
      await apiRequest("/api/users/change-password", {
        method: "PUT",
        body: JSON.stringify({
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        }),
      });

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showToast("Password changed. Please log in again.", "success");
      // Changing the password ends every session on the server.
      endLocalSession();
    } catch (error) {
      showToast(error.message || "Unable to change password.", "error");
    } finally {
      setPasswordSaving(false);
    }
  };

  // Theme selection
  const handleThemeChange = (selectedTheme) => {
    setTheme(selectedTheme);
    setThemeChoice(selectedTheme);
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const sections = [
    { id: "profile", label: "Profile", icon: UserRound },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "security", label: "Security", icon: ShieldCheck },
    { id: "data", label: "Your data", icon: Database },
    { id: "delete", label: "Delete account", icon: Trash2 },
  ];

  return (
    <div className="settings-page">

      <header className="settings-header">
        <div>
          <span className="settings-eyebrow">PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your account and personalize your TrackFlow experience.</p>
        </div>
      </header>

      <div className="settings-layout">

        {/* Navigation */}
        <aside className="settings-navigation">
          <span className="settings-nav-heading">GENERAL</span>

          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <button
                key={section.id}
                className={`settings-nav-item ${
                  activeSection === section.id ? "active" : ""
                }`}
                onClick={() => setActiveSection(section.id)}
              >
                <Icon size={18} />
                <span>{section.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="settings-content">

          {/* PROFILE */}
          {activeSection === "profile" && (
            <section className="settings-panel">

              <div className="settings-panel-heading">
                <div className="settings-heading-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2>Profile information</h2>
                  <p>Your personal account information.</p>
                </div>
              </div>

              <form onSubmit={handleProfileSave}>

                <div className="settings-form-group">
                  <label htmlFor="firstName">First name</label>

                  <input
                    id="firstName"
                    name="firstName"
                    value={profile.firstName}
                    onChange={handleProfileChange}
                    placeholder="Enter first name"
                    required
                  />
                </div>

                <div className="settings-form-group">
                  <label htmlFor="lastName">Last name</label>

                  <input
                    id="lastName"
                    name="lastName"
                    value={profile.lastName}
                    onChange={handleProfileChange}
                    placeholder="Enter last name"
                    required
                  />
                </div>

                <div className="settings-form-group">
                  <label htmlFor="email">Email address</label>

                  <div className="settings-input-icon">
                    <Mail size={17} />

                    <input
                      id="email"
                      type="email"
                      value={profile.email}
                      disabled
                    />
                  </div>

                  <span className="settings-hint">
                    Your registered email address cannot be changed here.
                  </span>
                </div>

                <div className="settings-form-group">
                  <label htmlFor="phone">Phone number</label>

                  <input
                    id="phone"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="settings-form-group">
                  <label htmlFor="jobTitle">Job title</label>

                  <input
                    id="jobTitle"
                    name="jobTitle"
                    value={profile.jobTitle}
                    onChange={handleProfileChange}
                    placeholder="e.g. Software Developer"
                  />
                </div>

                <div className="settings-form-group">
                  <label htmlFor="organization">Organization</label>

                  <input
                    id="organization"
                    name="organization"
                    value={profile.organization}
                    onChange={handleProfileChange}
                    placeholder="Enter organization"
                  />
                </div>

                <div className="settings-account-info">
                  <div>
                    <CalendarDays size={18} />
                    <span>Application start date</span>
                  </div>

                  <strong>
                    {user?.applicationStartDate || "Not available"}
                  </strong>
                </div>

                <button
                  className="settings-save-button"
                  type="submit"
                  disabled={profileSaving}
                >
                  {profileSaving ? (
                    <LoaderCircle
                      size={17}
                      className="settings-spinner"
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {profileSaving ? "Saving..." : "Save changes"}
                </button>

              </form>
            </section>
          )}

          {/* APPEARANCE */}
          {activeSection === "appearance" && (
            <section className="settings-panel">

              <div className="settings-panel-heading">
                <div className="settings-heading-icon">
                  <Palette size={21} />
                </div>

                <div>
                  <h2>Appearance</h2>
                  <p>Choose how TrackFlow looks on your device.</p>
                </div>
              </div>

              <div className="settings-theme-options">

                <button
                  className={`settings-theme-card ${
                    theme === "light" ? "selected" : ""
                  }`}
                  onClick={() => handleThemeChange("light")}
                >
                  <div className="theme-preview theme-preview-light">
                    <div className="theme-preview-sidebar" />

                    <div className="theme-preview-content">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>

                  <div className="settings-theme-label">
                    <span>Light mode</span>

                    {theme === "light" && (
                      <CheckCircle2 size={18} />
                    )}
                  </div>
                </button>

                <button
                  className={`settings-theme-card ${
                    theme === "dark" ? "selected" : ""
                  }`}
                  onClick={() => handleThemeChange("dark")}
                >
                  <div className="theme-preview theme-preview-dark">
                    <div className="theme-preview-sidebar" />

                    <div className="theme-preview-content">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>

                  <div className="settings-theme-label">
                    <span>Dark mode</span>

                    {theme === "dark" && (
                      <CheckCircle2 size={18} />
                    )}
                  </div>
                </button>

              </div>

              <div className="settings-option-row">
                <button
                  type="button"
                  className={theme === "system" ? "selected" : ""}
                  onClick={() => handleThemeChange("system")}
                >
                  Match my device
                </button>
              </div>

              <div className="settings-subsection">
                <h3>Text size</h3>
                <div className="settings-option-row">
                  {[["small", "Small"], ["default", "Default"], ["large", "Large"]].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={textSize === value ? "selected" : ""}
                      aria-pressed={textSize === value}
                      onClick={() => {
                        setSize(value);
                        setTextSize(value);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-info-box">
                <AlertCircle size={18} />

                <p>
                  Your theme preference is saved in this browser.
                </p>
              </div>

            </section>
          )}

          {/* SECURITY */}
          {activeSection === "security" && (
            <section className="settings-panel">

              <div className="settings-panel-heading">
                <div className="settings-heading-icon">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2>Password and security</h2>
                  <p>Keep your TrackFlow account secure.</p>
                </div>
              </div>

              <form onSubmit={handlePasswordSave}>

                {[
                  {
                    name: "currentPassword",
                    label: "Current password",
                    field: "current",
                  },
                  {
                    name: "newPassword",
                    label: "New password",
                    field: "new",
                  },
                  {
                    name: "confirmPassword",
                    label: "Confirm new password",
                    field: "confirm",
                  },
                ].map((item) => (
                  <div className="settings-form-group" key={item.name}>

                    <label htmlFor={item.name}>
                      {item.label}
                    </label>

                    <div className="settings-password-input">

                      <LockKeyhole size={17} />

                      <input
                        id={item.name}
                        name={item.name}
                        type={
                          showPasswords[item.field] ? "text" : "password"
                        }
                        value={password[item.name]}
                        onChange={handlePasswordChange}
                        placeholder={item.label}
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          togglePasswordVisibility(item.field)
                        }
                        aria-label={`Toggle ${item.label}`}
                      >
                        {showPasswords[item.field] ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>

                    </div>
                  </div>
                ))}

                <div className="settings-info-box">
                  <AlertCircle size={18} />

                  <p>
                    Your new password must contain at least 8 characters.
                    Your current password is required for verification.
                  </p>
                </div>

                <button
                  className="settings-save-button"
                  type="submit"
                  disabled={passwordSaving}
                >
                  {passwordSaving ? (
                    <LoaderCircle
                      size={17}
                      className="settings-spinner"
                    />
                  ) : (
                    <LockKeyhole size={17} />
                  )}

                  {passwordSaving ? "Updating..." : "Update password"}
                </button>

              </form>

              <div className="settings-subsection">
                <h3>Signed-in sessions</h3>
                <p>
                  {sessionCount === null
                    ? "Sign out everywhere if you used a shared or lost device."
                    : `${sessionCount} active ${sessionCount === 1 ? "session" : "sessions"}, including this one.`}
                </p>
                <button
                  type="button"
                  className="settings-action danger"
                  onClick={() => setConfirmLogoutAll(true)}
                >
                  <LogOut size={16} />
                  Sign out of all devices
                </button>
              </div>
            </section>
          )}

          {/* DATA EXPORT */}
          {activeSection === "data" && (
            <section className="settings-panel">

              <div className="settings-panel-heading">
                <div className="settings-heading-icon">
                  <Database size={21} />
                </div>

                <div>
                  <h2>Your data</h2>
                  <p>Download a copy of what you've saved in TrackFlow.</p>
                </div>
              </div>

              <div className="settings-option-row">
                {[["all", "Everything (JSON)"], ["tasks", "Tasks (CSV)"], ["daily-logs", "Daily logs (CSV)"]].map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    disabled={exporting}
                    onClick={() => handleExport(kind)}
                  >
                    <Download size={16} />
                    {label}
                  </button>
                ))}
              </div>

            </section>
          )}

          {/* DELETE ACCOUNT */}
          {activeSection === "delete" && (
            <section className="settings-panel">

              <div className="settings-panel-heading">
                <div className="settings-heading-icon settings-heading-danger">
                  <Trash2 size={21} />
                </div>

                <div>
                  <h2>Delete account</h2>
                  <p>Permanently remove your account and everything in it.</p>
                </div>
              </div>

              <div className="settings-info-box">
                <AlertCircle size={18} />
                <p>
                  Your profile, workspaces, projects, tasks, daily logs and calendar
                  events will be deleted. This cannot be undone. To keep a copy,
                  download it first under Your data.
                </p>
              </div>

              <form onSubmit={handleDeleteRequest}>
                <div className="settings-form-group">
                  <label htmlFor="deletePassword">Enter your password to confirm</label>
                  <div className="settings-password-input">
                    <LockKeyhole size={17} />
                    <input
                      id="deletePassword"
                      type="password"
                      autoComplete="current-password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="settings-action danger"
                  disabled={!deletePassword || deleting}
                >
                  <Trash2 size={16} />
                  Delete my account
                </button>
              </form>
            </section>
          )}

        </main>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete your account?"
        message="All your data will be permanently deleted. This cannot be undone."
        confirmText="Delete account"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDeleteAccount}
        loading={deleting}
      />

      <ConfirmDialog
        isOpen={confirmLogoutAll}
        title="Sign out of all devices?"
        message="You will need to log in again here and on every other device."
        confirmText="Sign out everywhere"
        onCancel={() => setConfirmLogoutAll(false)}
        onConfirm={handleLogoutAll}
        loading={loggingOut}
      />
    </div>
  );
}

export default Settings;