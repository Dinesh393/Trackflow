import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";

import Sidebar from "./Sidebar";
import "./DashboardLayout.css";
import "./polish.css";
import "./dark.css";

function DashboardLayout({ user, logout }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                closeSidebar();
            }
        };

        if (sidebarOpen) {
            document.body.style.overflow = "hidden";
            document.addEventListener("keydown", handleEscape);
        }

        return () => {
            document.body.style.overflow = "";
            document.removeEventListener("keydown", handleEscape);
        };
    }, [sidebarOpen]);

    return (
        <div className="dashboard-layout">

            {/* MOBILE HEADER */}
            <header className="dashboard-mobile-header">
                <button
                    type="button"
                    className="dashboard-menu-button"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    aria-label={sidebarOpen ? "Close menu" : "Open menu"}
                >
                    {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
                </button>

                <span>TrackFlow</span>
            </header>

            {/* MOBILE BACKDROP */}
            {sidebarOpen && (
                <div
                    className="dashboard-sidebar-backdrop"
                    onClick={closeSidebar}
                />
            )}

            {/* SIDEBAR */}
            <Sidebar
                user={user}
                logout={logout}
                sidebarOpen={sidebarOpen}
                closeSidebar={closeSidebar}
            />

            {/* MAIN CONTENT */}
            <main className="dashboard-main">
                <div className="dashboard-content">
                    <Outlet context={{ user }} />
                </div>
            </main>

        </div>
    );
}

export default DashboardLayout;