import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaThLarge,
  FaUsers,
  FaCalendarAlt,
  FaUserCheck,
  FaFileAlt,
  FaClock,
  FaChartBar,
  FaUserShield,
  FaCog,
  FaSignOutAlt,
  FaShieldAlt,
  FaCalendarCheck,
  FaUserCog,
  FaKey,
  FaHistory,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";

const Sidebar = ({ collapsed, toggleSidebar, mobileOpen, closeMobile }) => {
  const { logout, user } = useAuth();
  const { leaves } = useData();
  const navigate = useNavigate();

  const role = user?.role || "ADMIN";
  const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Define role specific navigation links
  let navItems = [];

  if (role === "ADMIN") {
    navItems = [
      { label: "Dashboard", path: "/dashboard", icon: <FaThLarge /> },
      { label: "Employee Management", path: "/employees", icon: <FaUsers /> },
      { label: "Duty Management", path: "/duty", icon: <FaCalendarAlt /> },
      { label: "Attendance", path: "/attendance", icon: <FaUserCheck /> },
      {
        label: "Leave Approval",
        path: "/leave",
        icon: <FaFileAlt />,
        badge: pendingLeaves > 0 ? pendingLeaves : null,
        badgeVariant: "bg-warning text-dark",
      },
      { label: "Holiday Calendar", path: "/holidays", icon: <FaCalendarCheck /> },
      { label: "Shift Management", path: "/shifts", icon: <FaClock /> },
      { label: "User Management", path: "/user-management", icon: <FaUserCog /> },
      { label: "Role Management", path: "/role-management", icon: <FaKey /> },
      { label: "Settings", path: "/settings", icon: <FaCog /> },
    ];
  } else if (role === "OFFICER") {
    navItems = [
      { label: "Dashboard", path: "/dashboard", icon: <FaThLarge /> },
      { label: "My Duty", path: "/duty", icon: <FaCalendarAlt /> },
      { label: "Attendance", path: "/attendance", icon: <FaUserCheck /> },
      { label: "Manage Team", path: "/employees", icon: <FaUsers /> },
      {
        label: "Approve Leave",
        path: "/leave",
        icon: <FaFileAlt />,
        badge: pendingLeaves > 0 ? pendingLeaves : null,
        badgeVariant: "bg-warning text-dark",
      },
      { label: "Duty Assignment", path: "/duty", icon: <FaCalendarCheck /> },
      { label: "Profile", path: "/profile", icon: <FaUserShield /> },
    ];
  } else if (role === "CONSTABLE") {
    navItems = [
      { label: "Dashboard", path: "/dashboard", icon: <FaThLarge /> },
      { label: "My Duty", path: "/duty", icon: <FaCalendarAlt /> },
      { label: "Attendance", path: "/attendance", icon: <FaUserCheck /> },
      { label: "Leave", path: "/leave", icon: <FaFileAlt /> },
      { label: "Holiday Calendar", path: "/holidays", icon: <FaCalendarCheck /> },
      { label: "Profile", path: "/profile", icon: <FaUserShield /> },
    ];
  }

  return (
    <aside
      className={`sidebar-container bg-police-gradient text-white d-flex flex-column justify-content-between p-3 ${
        collapsed ? "sidebar-collapsed" : ""
      } ${mobileOpen ? "sidebar-mobile-open" : ""}`}
    >
      <div>
        {/* Brand Header */}
        <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-white border-opacity-10">
          <div className="d-flex align-items-center gap-3 overflow-hidden">
            <div
              className="bg-warning text-police-navy rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm badge-pulse"
              style={{ width: "42px", height: "42px", flexShrink: 0 }}
            >
              <FaShieldAlt className="fs-4" />
            </div>
            {!collapsed && (
              <div className="text-truncate">
                <h6 className="fw-bold mb-0 text-white tracking-wide text-uppercase" style={{ fontSize: "0.95rem" }}>
                  POLICE PORTAL
                </h6>
                <small className="text-warning small d-block text-truncate fw-semibold" style={{ fontSize: "0.72rem" }}>
                  Role: {role}
                </small>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="nav flex-column gap-1 overflow-y-auto" style={{ maxHeight: "calc(100vh - 180px)" }}>
          {navItems.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.path}
              onClick={closeMobile}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              title={collapsed ? item.label : ""}
            >
              <span className="fs-5 d-flex align-items-center">{item.icon}</span>
              {!collapsed && <span className="flex-grow-1">{item.label}</span>}
              {!collapsed && item.badge && (
                <span className={`badge rounded-pill ${item.badgeVariant} ms-auto`}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="pt-3 border-top border-white border-opacity-10">
        {!collapsed && user && (
          <div className="d-flex align-items-center gap-2 mb-3 px-2">
            <div
              className="rounded-circle bg-warning text-police-navy d-flex align-items-center justify-content-center border border-2 border-light fw-bold"
              style={{ width: "36px", height: "36px", fontSize: "0.9rem" }}
            >
              <FaUserShield />
            </div>
            <div className="text-truncate" style={{ maxWidth: "150px" }}>
              <div className="fw-semibold text-white small text-truncate">{user.name}</div>
              <div className="text-white-50" style={{ fontSize: "0.72rem" }}>
                {user.rank}
              </div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="sidebar-link w-100 bg-transparent border-0 text-danger-light hover-bg-danger"
          style={{ color: "#FCA5A5" }}
        >
          <span className="fs-5">
            <FaSignOutAlt />
          </span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
