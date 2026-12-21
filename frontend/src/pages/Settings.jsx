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
  CalendarDays,
} from "lucide-react";

import { useOutletContext } from "react-router-dom";
import { apiRequest } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";

import "./Settings.css";

function Settings() {
  const { user } = useOutletContext() || {};
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState("profile");
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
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

  const [theme, setTheme] = useState(
    localStorage.getItem("trackflow-theme") || "light"
  );

  useEffect(() => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
    });
  }, [user]);

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (!profile.name.trim()) {
      showToast("Name cannot be empty.", "error");
      return;
    }

    setSaving(true);

    try {
      // Connect this to the profile-update API when available.
      showToast("Profile update API is not connected yet.", "info");
    } catch (error) {
      showToast(error.message || "Unable to update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();

    if (!password.currentPassword || !password.newPassword) {
      showToast("Please fill in all password fields.", "error");
      return;
    }

    if (password.newPassword.length < 8) {
      showToast("New password must contain at least 8 characters.", "error");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      showToast("New passwords do not match.", "error");
      return;
    }

    showToast("Password change API is not connected yet.", "info");
  };

  const handleThemeChange = (selectedTheme) => {
    setTheme(selectedTheme);
    localStorage.setItem("trackflow-theme", selectedTheme);
    document.documentElement.setAttribute("data-theme", selectedTheme);
    showToast(`${selectedTheme === "dark" ? "Dark" : "Light"} theme selected.`, "success");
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
                  <label htmlFor="settings-name">Full name</label>
                  <input
                    id="settings-name"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="settings-form-group">
                  <label htmlFor="settings-email">Email address</label>
                  <div className="settings-input-icon">
                    <Mail size={17} />
                    <input
                      id="settings-email"
                      name="email"
                      type="email"
                      value={profile.email}
                      disabled
                    />
                  </div>
                  <span className="settings-hint">
                    Your registered email address.
                  </span>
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

                <button className="settings-save-button" type="submit" disabled={saving}>
                  {saving ? (
                    <LoaderCircle size={17} className="settings-spinner" />
                  ) : (
                    <Save size={17} />
                  )}
                  Save changes
                </button>
              </form>
            </section>
          )}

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
                    {theme === "light" && <CheckCircle2 size={18} />}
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
                    {theme === "dark" && <CheckCircle2 size={18} />}
                  </div>
                </button>
              </div>

              <div className="settings-info-box">
                <AlertCircle size={18} />
                <p>
                  Theme selection is currently saved in this browser. Full
                  application-wide dark mode styling still needs to be applied.
                </p>
              </div>
            </section>
          )}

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
                    <label htmlFor={item.name}>{item.label}</label>

                    <div className="settings-password-input">
                      <LockKeyhole size={17} />

                      <input
                        id={item.name}
                        name={item.name}
                        type={showPasswords[item.field] ? "text" : "password"}
                        value={password[item.name]}
                        onChange={handlePasswordChange}
                        placeholder={item.label}
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(item.field)}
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
                    Use at least 8 characters. Password changes will be enabled
                    after connecting the backend endpoint.
                  </p>
                </div>

                <button className="settings-save-button" type="submit">
                  <LockKeyhole size={17} />
                  Update password
                </button>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default Settings;