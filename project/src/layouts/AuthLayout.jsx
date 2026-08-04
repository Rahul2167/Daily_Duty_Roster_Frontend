import React from "react";
import { Outlet } from "react-router-dom";
import ToastNotifications from "../components/ToastNotifications";

const AuthLayout = () => {
  return (
    <div className="login-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
      <Outlet />
      <ToastNotifications />
    </div>
  );
};

export default AuthLayout;
