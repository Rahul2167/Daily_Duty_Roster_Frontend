import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import Login from "../pages/Login/Login";
import Dashboard from "../pages/Dashboard/Dashboard";
import EmployeeList from "../pages/Employees/EmployeeList";
import EmployeeProfile from "../pages/Employees/EmployeeProfile";
import DutyManagement from "../pages/Duty/DutyManagement";
import AttendanceDashboard from "../pages/Attendance/AttendanceDashboard";
import LeaveManagement from "../pages/Leave/LeaveManagement";
import Holidays from "../pages/Holidays/Holidays";
import Shifts from "../pages/Shifts/Shifts";
import Profile from "../pages/Profile/Profile";
import Settings from "../pages/Settings/Settings";
import UserManagement from "../pages/UserManagement/UserManagement";
import RoleManagement from "../pages/RoleManagement/RoleManagement";
import CCTNSRecords from "../pages/CCTNS/CCTNSRecords";
import NotFound from "../pages/NotFound/NotFound";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user) {
    const userRole = (user?.role || "ADMIN").replace(/^ROLE_/, "").toUpperCase();
    const formattedAllowed = allowedRoles.map((r) => r.replace(/^ROLE_/, "").toUpperCase());
    if (!formattedAllowed.includes(userRole)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Protected Portal Routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* All Roles Access */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/holidays" element={<Holidays />} />

        {/* Admin & Officer Access */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OFFICER"]}>
              <EmployeeList />
            </ProtectedRoute>
          }
        />
        <Route path="/employees/view/:id" element={<EmployeeProfile />} />

        <Route
          path="/duty"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OFFICER", "CONSTABLE"]}>
              <DutyManagement />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/attendance"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OFFICER", "CONSTABLE"]}>
              <AttendanceDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/leave"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OFFICER", "CONSTABLE"]}>
              <LeaveManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/shifts"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OFFICER"]}>
              <Shifts />
            </ProtectedRoute>
          }
        />



        {/* CCTNS Records Access */}
        <Route
          path="/cctns-records"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OFFICER"]}>
              <CCTNSRecords />
            </ProtectedRoute>
          }
        />

        {/* Admin Exclusive Routes */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user-management"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/role-management"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <RoleManagement />
            </ProtectedRoute>
          }
        />

      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
