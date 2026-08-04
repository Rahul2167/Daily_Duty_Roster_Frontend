import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import ToastNotifications from "../components/ToastNotifications";

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => setCollapsed(!collapsed);
  const toggleMobile = () => setMobileOpen(!mobileOpen);
  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="d-flex min-vh-100 position-relative">
      <Sidebar
        collapsed={collapsed}
        toggleSidebar={toggleSidebar}
        mobileOpen={mobileOpen}
        closeMobile={closeMobile}
      />

      <div className={`main-wrapper flex-grow-1 w-100 ${collapsed ? "main-wrapper-collapsed" : ""}`}>
        <Navbar
          toggleSidebar={toggleSidebar}
          collapsed={collapsed}
          toggleMobile={toggleMobile}
        />

        <main className="p-3 p-md-4 p-xl-5">
          <Outlet />
        </main>

        <BottomNav />
      </div>

      <ToastNotifications />
    </div>
  );
};

export default MainLayout;
