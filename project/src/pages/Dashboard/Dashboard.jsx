import React from "react";
import { useAuth } from "../../context/AuthContext";
import AdminDashboard from "./AdminDashboard";
import OfficerDashboard from "./OfficerDashboard";
import ConstableDashboard from "./ConstableDashboard";

const Dashboard = () => {
  const { user } = useAuth();
  const role = user?.role || "ADMIN";

  if (role === "ADMIN") {
    return <AdminDashboard />;
  } else if (role === "OFFICER") {
    return <OfficerDashboard />;
  } else if (role === "CONSTABLE") {
    return <ConstableDashboard />;
  }

  return <AdminDashboard />;
};

export default Dashboard;
