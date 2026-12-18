import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function DashboardLayout({ user, logout }) {
    return (
        <div className="dashboard-layout">
            <Sidebar user={user} logout={logout} />

            <main className="dashboard-main">
                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default DashboardLayout;