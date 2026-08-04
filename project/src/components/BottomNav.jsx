import React from "react";
import { NavLink } from "react-router-dom";
import { FaThLarge, FaCalendarAlt, FaUserCheck, FaFileAlt, FaUserShield } from "react-icons/fa";

const BottomNav = () => {
  const items = [
    { label: "Dashboard", path: "/dashboard", icon: <FaThLarge /> },
    { label: "Duty", path: "/duty", icon: <FaCalendarAlt /> },
    { label: "Attendance", path: "/attendance", icon: <FaUserCheck /> },
    { label: "Leave", path: "/leave", icon: <FaFileAlt /> },
    { label: "Profile", path: "/profile", icon: <FaUserShield /> },
  ];

  return (
    <div className="bottom-nav d-lg-none py-1">
      <div className="container-fluid d-flex justify-content-around align-items-center">
        {items.map((item, idx) => (
          <NavLink
            key={idx}
            to={item.path}
            className={({ isActive }) => `bottom-nav-link ${isActive ? "active" : ""}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default BottomNav;
