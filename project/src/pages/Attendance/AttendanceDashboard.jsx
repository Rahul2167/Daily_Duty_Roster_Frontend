import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Badge } from "react-bootstrap";
import {
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaBed,
  FaCalendarMinus,
  FaFileCsv,
  FaFilePdf,
  FaPlus,
  FaCalendarAlt,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/Common/StatusBadge";
import DataTable from "../../components/DataTable";
import MarkAttendanceModal from "./MarkAttendanceModal";
import { exportToCSV } from "../../utils/csvExport";
import { exportToPDF } from "../../utils/pdfExport";
import { motion } from "framer-motion";

const AttendanceDashboard = () => {
  const { user } = useAuth();
  const { attendance, stationInfo } = useData();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showMarkModal, setShowMarkModal] = useState(false);

  const formattedRole = (user?.role || "ADMIN").replace(/^ROLE_/, "").toUpperCase();
  const isConstable = formattedRole === "CONSTABLE" || formattedRole === "EMPLOYEE";

  // Constable can ONLY view their own attendance records
  const relevantAttendance = isConstable
    ? (attendance || []).filter((a) => {
        const empIdMatch = a.employeeId && (String(a.employeeId) === String(user?.employeeId) || String(a.employeeId) === String(user?.id));
        const buckleMatch = a.employeeBuckleNumber && user?.buckleNumber && a.employeeBuckleNumber.toLowerCase() === user.buckleNumber.toLowerCase();
        const nameMatch = a.employeeName && user?.name && a.employeeName.toLowerCase().includes(user.name.toLowerCase());
        return empIdMatch || buckleMatch || nameMatch;
      })
    : (attendance || []);

  // Compute stat counts matching backend status casing
  const presentCount = relevantAttendance.filter((a) => (a.status || "").toUpperCase() === "PRESENT").length;
  const absentCount = relevantAttendance.filter((a) => (a.status || "").toUpperCase() === "ABSENT").length;
  const lateCount = relevantAttendance.filter((a) => (a.status || "").toUpperCase() === "LATE").length;
  const halfDayCount = relevantAttendance.filter((a) => (a.status || "").toUpperCase() === "HALF_DAY" || (a.status || "").toUpperCase() === "HALF DAY").length;
  const leaveCount = relevantAttendance.filter((a) => (a.status || "").toUpperCase().includes("LEAVE")).length;
  const weeklyOffCount = relevantAttendance.filter((a) => (a.status || "").toUpperCase().includes("WEEKLY") || (a.status || "").toUpperCase().includes("OFF")).length;

  const filteredAttendance = relevantAttendance.filter((a) => {
    if (statusFilter !== "ALL" && (a.status || "").toUpperCase() !== statusFilter.toUpperCase()) return false;
    return true;
  });

  const handleExportCSV = () => {
    const data = filteredAttendance.map((a) => ({
      "Attendance ID": a.id,
      Employee: a.employeeName || a.name,
      Rank: a.employeeRank || a.rank,
      "Buckle Number": a.employeeBuckleNumber || a.buckleNumber,
      Date: a.attendanceDate || a.date,
      "Time In": a.checkInTime || a.timeIn,
      "Time Out": a.checkOutTime || a.timeOut,
      Status: a.status,
      Remarks: a.remarks,
    }));
    exportToCSV(data, "Police_Attendance_Register.csv");
  };

  const handleExportPDF = () => {
    const columns = [
      { header: "Officer Name", key: "employeeName" },
      { header: "Buckle No", key: "employeeBuckleNumber" },
      { header: "Date", key: "attendanceDate" },
      { header: "Time In", key: "checkInTime" },
      { header: "Time Out", key: "checkOutTime" },
      { header: "Status", key: "status" },
      { header: "Remarks", key: "remarks" },
    ];
    exportToPDF("Police Station Attendance Roll", columns, filteredAttendance, stationInfo);
  };

  const tableColumns = [
    {
      header: "Employee Officer",
      key: "employeeName",
      sortable: true,
      render: (row) => {
        const empName = row.employeeName || row.name || "Police Officer";
        const empRank = row.employeeRank || row.rank || "";
        const empBuckle = row.employeeBuckleNumber || row.buckleNumber || "BC-000";
        return (
          <div>
            <div className="fw-bold text-police-navy">{empName}</div>
            <small className="text-muted fw-semibold">
              {empRank ? `${empRank} • ` : ""}{empBuckle}
            </small>
          </div>
        );
      },
    },
    {
      header: "Date",
      key: "date",
      sortable: true,
      render: (row) => <span className="fw-semibold">{row.attendanceDate || row.date}</span>,
    },
    {
      header: "Time In",
      key: "timeIn",
      sortable: true,
      render: (row) => <Badge bg="light" className="text-dark border">{row.checkInTime || row.timeIn || "08:00 AM"}</Badge>,
    },
    {
      header: "Time Out",
      key: "timeOut",
      sortable: true,
      render: (row) => <Badge bg="light" className="text-dark border">{row.checkOutTime || row.timeOut || "--:--"}</Badge>,
    },
    {
      header: "Status",
      key: "status",
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Remarks",
      key: "remarks",
      render: (row) => (
        <span className="small text-muted fst-italic text-truncate d-block" style={{ maxWidth: "220px" }}>
          {row.remarks || "--"}
        </span>
      ),
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Attendance Command & Muster Roll"
        subtitle="Track daily attendance logs, muster roll verification, check-in/out timings, and officer strength stats."
        breadcrumbs={[{ label: "Attendance" }]}
        actions={
          <div className="d-flex gap-2">
            <Button variant="outline-primary" className="rounded-pill d-flex align-items-center gap-1" onClick={handleExportCSV}>
              <FaFileCsv /> Export CSV
            </Button>
            <Button variant="outline-danger" className="rounded-pill d-flex align-items-center gap-1" onClick={handleExportPDF}>
              <FaFilePdf /> Export PDF
            </Button>
            <Button
              variant="warning"
              className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={() => setShowMarkModal(true)}
            >
              <FaPlus /> Mark Attendance
            </Button>
          </div>
        }
      />

      {/* KPI Cards Grid */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} lg={2}>
          <StatCard title="Present" value={presentCount} icon={<FaUserCheck />} color="success" />
        </Col>
        <Col xs={12} sm={6} lg={2}>
          <StatCard title="Absent" value={absentCount} icon={<FaUserTimes />} color="danger" />
        </Col>
        <Col xs={12} sm={6} lg={2}>
          <StatCard title="Late Check-In" value={lateCount} icon={<FaClock />} color="warning" />
        </Col>
        <Col xs={12} sm={6} lg={2}>
          <StatCard title="Half Day" value={halfDayCount} icon={<FaCalendarMinus />} color="info" />
        </Col>
        <Col xs={12} sm={6} lg={2}>
          <StatCard title="On Leave" value={leaveCount} icon={<FaBed />} color="primary" />
        </Col>
        <Col xs={12} sm={6} lg={2}>
          <StatCard title="Weekly Off" value={weeklyOffCount} icon={<FaCalendarAlt />} color="secondary" />
        </Col>
      </Row>

      {/* Filter Bar */}
      <Card className="card-custom mb-4 border-0 shadow-sm">
        <Card.Body className="p-3">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-muted">Filter Status:</span>
              <Form.Select
                size="sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: "180px" }}
                className="rounded-3"
              >
                <option value="ALL">All Statuses</option>
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LATE">Late</option>
                <option value="HALF_DAY">Half Day</option>
                <option value="ON_LEAVE">On Leave</option>
                <option value="WEEKLY_OFF">Weekly Off</option>
              </Form.Select>
            </div>
            <span className="small text-muted">
              Total Logged Records: <strong className="text-police-navy">{filteredAttendance.length}</strong>
            </span>
          </div>
        </Card.Body>
      </Card>

      {/* Attendance Log Table */}
      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4">
          <DataTable
            columns={tableColumns}
            data={filteredAttendance}
            searchable={true}
            searchPlaceholder="Search officer name, buckle number, status..."
            itemsPerPage={10}
          />
        </Card.Body>
      </Card>

      {/* Mark Attendance Modal */}
      <MarkAttendanceModal show={showMarkModal} onHide={() => setShowMarkModal(false)} />
    </motion.div>
  );
};

export default AttendanceDashboard;
