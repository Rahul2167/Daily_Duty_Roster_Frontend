import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiService from "../services/api";

const DataContext = createContext();

const DEFAULT_SHIFTS = [
  { id: 1, shiftName: "Morning Shift", startTime: "08:00 AM", endTime: "04:00 PM", description: "Primary day patrol, CCTNS desk & reception", active: true },
  { id: 2, shiftName: "Evening Shift", startTime: "04:00 PM", endTime: "12:00 AM", description: "Peak traffic & commercial center patrol", active: true },
  { id: 3, shiftName: "Night Shift", startTime: "12:00 AM", endTime: "08:00 AM", description: "Mobile patrol, PCR & station lockup security", active: true },
  { id: 4, shiftName: "General Day Desk", startTime: "09:00 AM", endTime: "05:00 PM", description: "Administrative work, passports & licensing", active: true },
  { id: 5, shiftName: "Emergency PCR Patrol", startTime: "24 Hours", endTime: "Rotational", description: "Rapid response patrol van unit", active: true },
];

export const DataProvider = ({ children }) => {
  const [stationInfo, setStationInfo] = useState({
    name: "Central Police Station",
    code: "CPS-01",
    district: "Central District",
    zone: "Zone 1",
    totalStaff: 0,
    activeStaff: 0,
    onLeave: 0,
    onDuty: 0,
  });

  const [employees, setEmployees] = useState([]);
  const [duties, setDuties] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [shifts, setShifts] = useState(DEFAULT_SHIFTS);
  const [crimeRecords, setCrimeRecords] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [dailyAllocation, setDailyAllocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = "info") => {
    setToastMessage({ id: Date.now(), message, type });
  };

  const clearToast = () => setToastMessage(null);

  // Fetch live backend data — role-aware
  const refreshLiveData = useCallback(async () => {
    setLoading(true);
    const savedUser = localStorage.getItem("police_app_user");
    let currentRole = "ADMIN";
    let currentEmpId = null;
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        currentRole = parsed.role || "ADMIN";
        currentEmpId = parsed.employeeId;
      } catch (e) {}
    }

    const isConstable = currentRole === "CONSTABLE";

    try {
      if (isConstable) {
        // CONSTABLE: fetch full station duties, employees & daily allocation so admin/officer updates show to all, but own attendance & leaves
        const [dutyRes, attRes, leaveRes, holRes, empRes, allocRes] = await Promise.allSettled([
          apiService.getDuties(),
          apiService.getMyAttendance(),
          apiService.getMyLeaves(),
          apiService.getHolidays(),
          apiService.getEmployees(),
          apiService.getDailyAllocation(),
        ]);

        if (dutyRes.status === "fulfilled" && Array.isArray(dutyRes.value)) setDuties(dutyRes.value);
        if (attRes.status === "fulfilled" && Array.isArray(attRes.value)) setAttendance(attRes.value);
        if (leaveRes.status === "fulfilled" && Array.isArray(leaveRes.value)) setLeaves(leaveRes.value);
        if (holRes.status === "fulfilled" && Array.isArray(holRes.value)) setHolidays(holRes.value);
        if (empRes.status === "fulfilled" && Array.isArray(empRes.value)) setEmployees(empRes.value);
        if (allocRes.status === "fulfilled" && allocRes.value) setDailyAllocation(allocRes.value);
      } else {
        // ADMIN / OFFICER: fetch all data
        const [empRes, dutyRes, attRes, leaveRes, holRes, shiftRes, allocRes] = await Promise.allSettled([
          apiService.getEmployees(),
          apiService.getDuties(),
          apiService.getAttendance(),
          apiService.getLeaves(),
          apiService.getHolidays(),
          apiService.getShifts(),
          apiService.getDailyAllocation(),
        ]);

        if (empRes.status === "fulfilled" && Array.isArray(empRes.value)) {
          setEmployees(empRes.value);
          setStationInfo((prev) => ({
            ...prev,
            totalStaff: empRes.value.length,
            activeStaff: empRes.value.filter((e) => e.status === "ACTIVE").length,
            onLeave: empRes.value.filter((e) => e.status === "On Leave" || e.status === "ON_LEAVE").length,
          }));
        }
        if (dutyRes.status === "fulfilled" && Array.isArray(dutyRes.value)) setDuties(dutyRes.value);
        if (attRes.status === "fulfilled" && Array.isArray(attRes.value)) setAttendance(attRes.value);
        if (leaveRes.status === "fulfilled" && Array.isArray(leaveRes.value)) setLeaves(leaveRes.value);
        if (holRes.status === "fulfilled" && Array.isArray(holRes.value)) setHolidays(holRes.value);
        if (shiftRes.status === "fulfilled" && Array.isArray(shiftRes.value)) {
          setShifts(shiftRes.value.length > 0 ? shiftRes.value : DEFAULT_SHIFTS);
        }

        if (allocRes.status === "fulfilled" && allocRes.value) {
          const cached = localStorage.getItem("custom_daily_allocation_sheet");
          let parsedCached = null;
          if (cached) {
            try { parsedCached = JSON.parse(cached); } catch (e) {}
          }
          const merged = {
            ...allocRes.value,
            operationalHeader: allocRes.value.operationalHeader || parsedCached?.operationalHeader,
            officerAssignments: allocRes.value.officerAssignments || parsedCached?.officerAssignments,
            specializedDesks: allocRes.value.specializedDesks || parsedCached?.specializedDesks,
          };
          setDailyAllocation(merged);
        }
      }
    } catch (error) {
      console.error("Error refreshing live data from Spring Boot backend:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("police_app_token");
    if (token) {
      refreshLiveData();
    }
  }, [refreshLiveData]);

  const logAction = (user, role, action) => {
    const newLog = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toLocaleString("en-IN"),
      user: user || "System User",
      role: role || "ADMIN",
      action: action,
      ipAddress: "192.168.1." + Math.floor(10 + Math.random() * 80),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const updateDailyAllocation = async (updatedSheet) => {
    try {
      localStorage.setItem("custom_daily_allocation_sheet", JSON.stringify(updatedSheet));
      const saved = await apiService.saveDailyAllocation(updatedSheet);
      const merged = {
        ...updatedSheet,
        ...saved,
        operationalHeader: updatedSheet.operationalHeader || saved?.operationalHeader,
        officerAssignments: updatedSheet.officerAssignments || saved?.officerAssignments,
        specializedDesks: updatedSheet.specializedDesks || saved?.specializedDesks,
      };
      setDailyAllocation(merged);
      showToast("Daily Allocation Roster saved to database!", "success");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to save Daily Allocation to database.", "danger");
    }
  };

  // Employee CRUD
  const addEmployee = async (newEmp) => {
    try {
      const created = await apiService.createEmployee(newEmp);
      showToast(`Employee ${created.name || newEmp.name} added to database!`, "success");
      refreshLiveData();
      return created;
    } catch (error) {
      showToast("Failed to create employee in backend database.", "danger");
      throw error;
    }
  };

  const updateEmployee = async (id, updatedData) => {
    try {
      const updated = await apiService.updateEmployee(id, updatedData);
      showToast("Employee details updated in database!", "success");
      refreshLiveData();
      return updated;
    } catch (error) {
      showToast("Failed to update employee in database.", "danger");
      throw error;
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await apiService.deleteEmployee(id);
      showToast("Employee removed from database.", "warning");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to delete employee from database.", "danger");
      throw error;
    }
  };

  // Duty CRUD
  const assignDuty = async (newDuty) => {
    try {
      const duty = await apiService.createDuty(newDuty);
      showToast("Duty assigned and saved to database!", "success");
      refreshLiveData();
      return duty;
    } catch (error) {
      showToast("Failed to assign duty in database.", "danger");
      throw error;
    }
  };

  const deleteDuty = async (id) => {
    try {
      await apiService.deleteDuty(id);
      showToast("Duty assignment removed from database.", "warning");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to delete duty.", "danger");
      throw error;
    }
  };

  // Attendance Operations
  const markAttendance = async (newAtt) => {
    try {
      const att = await apiService.markAttendance(newAtt);
      showToast("Attendance record saved to database!", "success");
      refreshLiveData();
      return att;
    } catch (error) {
      showToast("Failed to save attendance in database.", "danger");
      throw error;
    }
  };

  // Leave Operations
  const applyLeave = async (newLeave) => {
    try {
      const leave = await apiService.submitLeave(newLeave);
      showToast("Leave application submitted to database!", "info");
      refreshLiveData();
      return leave;
    } catch (error) {
      showToast("Failed to submit leave in database.", "danger");
      throw error;
    }
  };

  const approveLeave = async (id, approverName = "Admin", remarks = "") => {
    try {
      await apiService.approveLeave(id, approverName, remarks);
      showToast("Leave request approved in database!", "success");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to approve leave in database.", "danger");
    }
  };

  const rejectLeave = async (id, approverName = "Admin", remarks = "") => {
    try {
      await apiService.rejectLeave(id, approverName, remarks);
      showToast("Leave request rejected in database.", "warning");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to reject leave in database.", "danger");
    }
  };

  // Holiday Operations
  const addHoliday = async (holidayData) => {
    try {
      const created = await apiService.createHoliday(holidayData);
      showToast("Station holiday added to database!", "success");
      refreshLiveData();
      return created;
    } catch (error) {
      showToast("Failed to create holiday in database.", "danger");
      throw error;
    }
  };

  const deleteHoliday = async (id) => {
    try {
      await apiService.deleteHoliday(id);
      showToast("Holiday deleted from database.", "warning");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to delete holiday from database.", "danger");
      throw error;
    }
  };

  // Shift Operations
  const addShift = async (shiftData) => {
    try {
      const created = await apiService.createShift(shiftData);
      showToast("New shift created in database!", "success");
      refreshLiveData();
      return created;
    } catch (error) {
      showToast("Failed to create shift.", "danger");
      throw error;
    }
  };

  const updateShift = async (id, shiftData) => {
    try {
      const updated = await apiService.updateShift(id, shiftData);
      showToast("Shift timings updated in database!", "success");
      refreshLiveData();
      return updated;
    } catch (error) {
      showToast("Failed to update shift.", "danger");
      throw error;
    }
  };

  const deleteShift = async (id) => {
    try {
      await apiService.deleteShift(id);
      showToast("Shift deleted from database.", "warning");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to delete shift.", "danger");
      throw error;
    }
  };

  // User Security Operations
  const resetUserPassword = async (employeeId, newPassword = "police123") => {
    try {
      await apiService.resetUserPassword(employeeId, newPassword);
      showToast(`Password reset successfully! Temporary password set to: ${newPassword}`, "success");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to reset user password in database.", "danger");
    }
  };

  const updateUserRole = async (employeeId, role) => {
    try {
      await apiService.updateUserRole(employeeId, role);
      showToast(`User system role updated to ${role}!`, "success");
      refreshLiveData();
    } catch (error) {
      showToast("Failed to update user role.", "danger");
    }
  };


  return (
    <DataContext.Provider
      value={{
        stationInfo,
        employees,
        duties,
        attendance,
        leaves,
        holidays,
        shifts,
        crimeRecords,
        auditLogs,
        dailyAllocation,
        loading,
        refreshLiveData,
        updateDailyAllocation,
        toastMessage,
        showToast,
        clearToast,
        logAction,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        assignDuty,
        deleteDuty,
        markAttendance,
        applyLeave,
        approveLeave,
        rejectLeave,
        addHoliday,
        deleteHoliday,
        addShift,
        updateShift,
        deleteShift,
        resetUserPassword,
        updateUserRole,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
