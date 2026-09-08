import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 90000, // 90 seconds timeout to allow Render free tier backend cold start (~1 min)
});

// Interceptor for JWT auth token — skip Authorization header for auth/* endpoints
apiClient.interceptors.request.use(
  (config) => {
    const isAuthEndpoint = config.url && config.url.startsWith("/auth/");
    if (!isAuthEndpoint) {
      const token = localStorage.getItem("police_app_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — auto-clear stale session on 401/403 (not on login endpoint)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = error.config?.url?.startsWith("/auth/");
    if (!isAuthEndpoint && (error.response?.status === 401 || error.response?.status === 403)) {
      localStorage.removeItem("police_app_token");
      localStorage.removeItem("police_app_auth");
      localStorage.removeItem("police_app_user");
      // Redirect to login if not already there
      if (!window.location.pathname.includes("/login") && !window.location.pathname === "/") {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  // Auth API
  login: async (credentials) => {
    // Clear any stale token before login so it never gets sent to the auth endpoint
    localStorage.removeItem("police_app_token");
    localStorage.removeItem("police_app_auth");
    localStorage.removeItem("police_app_user");
    const response = await apiClient.post("/auth/login", credentials);
    if (response.data && response.data.token) {
      localStorage.setItem("police_app_token", response.data.token);
    }
    return response.data;
  },

  // Employees API
  getEmployees: async () => {
    const response = await apiClient.get("/employees");
    return response.data;
  },

  getMyProfile: async () => {
    const response = await apiClient.get("/employees/me");
    return response.data;
  },

  createEmployee: async (data) => {
    const response = await apiClient.post("/employees", data);
    return response.data;
  },


  updateEmployee: async (id, data) => {
    const response = await apiClient.put(`/employees/${id}`, data);
    return response.data;
  },

  deleteEmployee: async (id) => {
    await apiClient.delete(`/employees/${id}`);
    return true;
  },

  // Daily Allocation Roster API
  getDailyAllocation: async (date) => {
    const url = date ? `/duties/daily-roster?date=${date}` : "/duties/daily-roster";
    const response = await apiClient.get(url);
    return response.data;
  },

  saveDailyAllocation: async (sheetData) => {
    const response = await apiClient.post("/duties/daily-roster", sheetData);
    return response.data;
  },

  // Duties API
  getDuties: async (date) => {
    const url = date ? `/duties?date=${date}` : "/duties";
    const response = await apiClient.get(url);
    return response.data;
  },

  getMyDuties: async () => {
    const response = await apiClient.get("/duties/my");
    return response.data;
  },

  createDuty: async (data) => {
    const response = await apiClient.post("/duties", data);
    return response.data;
  },

  deleteDuty: async (id) => {
    await apiClient.delete(`/duties/${id}`);
    return true;
  },

  // Attendance API
  getAttendance: async (date) => {
    const url = date ? `/attendance?date=${date}` : "/attendance";
    const response = await apiClient.get(url);
    return response.data;
  },

  getMyAttendance: async () => {
    const response = await apiClient.get("/attendance/my");
    return response.data;
  },

  markAttendance: async (data) => {
    const response = await apiClient.post("/attendance", data);
    return response.data;
  },

  // Leaves API
  getLeaves: async () => {
    const response = await apiClient.get("/leaves");
    return response.data;
  },

  getMyLeaves: async () => {
    const response = await apiClient.get("/leaves/my");
    return response.data;
  },

  submitLeave: async (data) => {
    const response = await apiClient.post("/leaves", data);
    return response.data;
  },

  approveLeave: async (id, approvedBy = "Admin", remarks = "") => {
    const response = await apiClient.put(`/leaves/${id}/approve?approvedBy=${approvedBy}&remarks=${remarks}`);
    return response.data;
  },

  rejectLeave: async (id, approvedBy = "Admin", remarks = "") => {
    const response = await apiClient.put(`/leaves/${id}/reject?approvedBy=${approvedBy}&remarks=${remarks}`);
    return response.data;
  },

  // Holidays API
  getHolidays: async () => {
    const response = await apiClient.get("/holidays");
    return response.data;
  },

  createHoliday: async (data) => {
    const response = await apiClient.post("/holidays", data);
    return response.data;
  },

  deleteHoliday: async (id) => {
    await apiClient.delete(`/holidays/${id}`);
    return true;
  },

  // Shifts API
  getShifts: async () => {
    const response = await apiClient.get("/shifts");
    return response.data;
  },

  createShift: async (data) => {
    const response = await apiClient.post("/shifts", data);
    return response.data;
  },

  updateShift: async (id, data) => {
    const response = await apiClient.put(`/shifts/${id}`, data);
    return response.data;
  },

  deleteShift: async (id) => {
    await apiClient.delete(`/shifts/${id}`);
    return true;
  },

  // User Security & Role Management API
  resetUserPassword: async (employeeId, newPassword = "") => {
    const response = await apiClient.post(
      `/auth/reset-password?employeeId=${employeeId}&newPassword=${encodeURIComponent(newPassword)}`
    );
    return response.data;
  },

  updateUserRole: async (employeeId, role) => {
    const response = await apiClient.post(
      `/auth/update-role?employeeId=${employeeId}&role=${encodeURIComponent(role)}`
    );
    return response.data;
  },

  // Dashboard Stats API
  getDashboardStats: async () => {
    const response = await apiClient.get("/dashboard/stats");
    return response.data;
  },
};

export default apiService;
