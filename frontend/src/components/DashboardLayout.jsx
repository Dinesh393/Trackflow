import React, { useEffect, useState } from "react";

import { Outlet } from "react-router-dom";

import { Menu, X } from "lucide-react";

import Sidebar from "./Sidebar";

import "./DashboardLayout.css";

function DashboardLayout({ user, logout }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setSidebarOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = sidebarOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [sidebarOpen]);

    return (
        <div className="dashboard-layout">

            <header className="dashboard-mobile-header">
                <div className="dashboard-mobile-brand">
                    <div className="dashboard-brand-mark">T</div>
                    <span>TrackFlow</span>
                </div>

                <button
                    type="button"
                    className="dashboard-menu-button"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    aria-label={
                        sidebarOpen ? "Close navigation" : "Open navigation"
                    }
                    aria-expanded={sidebarOpen}
                >
                    {sidebarOpen ? (
                        <X size={22} />
                    ) : (
                        <Menu size={22} />
                    )}
                </button>
            </header>

            {sidebarOpen && (
                <button
                    type="button"
                    className="dashboard-sidebar-backdrop"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation"
                />
            )}

            <Sidebar
                user={user}
                logout={logout}
                sidebarOpen={sidebarOpen}
                closeSidebar={() => setSidebarOpen(false)}
            />

            <main className="dashboard-main">
                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>

        </div>
    );
}

export default DashboardLayout;