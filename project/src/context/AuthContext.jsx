import React, { createContext, useContext, useState } from "react";
import apiService from "../services/api";
import { PERMISSION_MATRIX } from "../services/mockData";

const AuthContext = createContext();

// Normalize backend roles (ROLE_SUPERVISOR, ROLE_EMPLOYEE, etc.) to canonical frontend roles
const normalizeRole = (rawRole) => {
  if (!rawRole) return "CONSTABLE";
  const r = rawRole.replace(/^ROLE_/, "").toUpperCase();
  if (r === "ADMIN" || r === "SHO") return "ADMIN";
  if (r === "SUPERVISOR" || r === "OFFICER" || r === "PI" || r === "API" || r === "PSI" || r === "SI") return "OFFICER";
  return "CONSTABLE"; // EMPLOYEE, CONSTABLE, STAFF, DATA_ENTRY, etc.
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("police_app_user");
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.role) {
        parsed.role = normalizeRole(parsed.role);
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("police_app_auth") === "true" && !!localStorage.getItem("police_app_token");
  });

  const login = async (credentials) => {
    try {
      const response = await apiService.login({
        username: credentials.username,
        password: credentials.password,
      });

      const rawRole = response.role || credentials.role || "ADMIN";
      const normalizedRole = normalizeRole(rawRole);

      const userData = {
        id: response.employeeId ? `EMP-${response.employeeId}` : "EMP-1001",
        employeeId: response.employeeId,
        username: response.username,
        buckleNumber: response.buckleNumber || response.username,
        name: response.name || response.username,
        rank: response.rank || "Officer",
        role: normalizedRole,
        token: response.token,
        station: "Central Police Station",
      };

      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem("police_app_user", JSON.stringify(userData));
      localStorage.setItem("police_app_auth", "true");
      if (response.token) {
        localStorage.setItem("police_app_token", response.token);
      }
      return { success: true, user: userData };
    } catch (error) {
      console.error("Login failed:", error);
      setIsAuthenticated(false);
      localStorage.removeItem("police_app_auth");
      localStorage.removeItem("police_app_token");
      localStorage.removeItem("police_app_user");
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem("police_app_auth");
    localStorage.removeItem("police_app_token");
    localStorage.removeItem("police_app_user");
  };

  const hasPermission = (permissionKey) => {
    if (!user || !user.role) return false;
    const roleKey = normalizeRole(user.role);
    const allowedPermissions = PERMISSION_MATRIX[roleKey] || [];
    return allowedPermissions.includes(permissionKey);
  };

  const updateUserProfile = (updatedDetails) => {
    const updated = { ...user, ...updatedDetails };
    setUser(updated);
    localStorage.setItem("police_app_user", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, hasPermission, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
