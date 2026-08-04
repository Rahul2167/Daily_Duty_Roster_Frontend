import React from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaCalendarMinus,
  FaBed,
  FaUserMinus,
  FaExclamationTriangle,
  FaShieldAlt,
} from "react-icons/fa";

const StatusBadge = ({ status }) => {
  const norm = (status || "").toLowerCase();

  let bgClass = "bg-secondary text-white";
  let icon = <FaShieldAlt />;

  if (norm === "present" || norm === "active" || norm === "approved" || norm === "completed") {
    bgClass = "bg-success text-white";
    icon = <FaCheckCircle />;
  } else if (norm === "absent" || norm === "rejected" || norm === "suspended") {
    bgClass = "bg-danger text-white";
    icon = <FaTimesCircle />;
  } else if (norm === "late" || norm === "pending" || norm === "in progress") {
    bgClass = "bg-warning text-dark";
    icon = <FaClock />;
  } else if (norm === "on leave" || norm === "leave") {
    bgClass = "bg-info text-dark";
    icon = <FaBed />;
  } else if (norm === "weekly off" || norm === "duty off") {
    bgClass = "bg-secondary text-white";
    icon = <FaCalendarMinus />;
  } else if (norm === "half day") {
    bgClass = "bg-primary text-white";
    icon = <FaUserMinus />;
  } else if (norm === "high alert" || norm === "assigned") {
    bgClass = "bg-dark text-white";
    icon = <FaExclamationTriangle />;
  }

  return (
    <span className={`badge-status ${bgClass} shadow-sm`}>
      {icon} {status}
    </span>
  );
};

export default StatusBadge;
