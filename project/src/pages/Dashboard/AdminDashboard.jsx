import React, { useState } from "react";
import { Row, Col, Card, Button, Table, Badge } from "react-bootstrap";
import {
  FaUsers,
  FaUserShield,
  FaUserTag,
  FaUserCheck,
  FaUserTimes,
  FaBed,
  FaMoon,
  FaCalendarAlt,
  FaPlus,
  FaFileExport,
  FaCheck,
  FaTimes,
  FaShieldAlt,
  FaClock,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import StatCard from "../../components/StatCard";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import AssignDutyModal from "../Duty/AssignDutyModal";
import MarkAttendanceModal from "../Attendance/MarkAttendanceModal";
import ApplyLeaveModal from "../Leave/ApplyLeaveModal";
import EmployeeForm from "../Employees/EmployeeForm";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const {
    employees,
    duties,
    attendance,
    leaves,
    holidays,
    shifts,
    approveLeave,
    rejectLeave,
  } = useData();

  const [showAssignDutyModal, setShowAssignDutyModal] = useState(false);
  const [showMarkAttModal, setShowMarkAttModal] = useState(false);
  const [showApplyLeaveModal, setShowApplyLeaveModal] = useState(false);
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);

  // Compute KPI Statistics
  const totalEmployees = (employees || []).length;
  const totalOfficers = (employees || []).filter((e) => e.role === "OFFICER" || e.role === "ROLE_OFFICER" || (e.rank && (e.rank.includes("Inspector") || e.rank.includes("PSI") || e.rank.includes("API")))).length;
  const totalConstables = (employees || []).filter((e) => e.role === "CONSTABLE" || e.role === "ROLE_EMPLOYEE" || (e.rank && e.rank.includes("Constable"))).length;

  const presentToday = (attendance || []).filter((a) => a.status === "Present" || a.status === "PRESENT" || a.status === "Late").length;
  const absentToday = (attendance || []).filter((a) => a.status === "Absent" || a.status === "ABSENT").length;
  const onLeave = (employees || []).filter((e) => e.status === "On Leave" || e.status === "ON_LEAVE").length;
  const nightDuty = (duties || []).filter((d) => d.shift === "Night Shift" || (d.dutyType && d.dutyType.includes("Night"))).length;

  const todayDuties = (duties || []).slice(0, 5);
  const recentLeaves = (leaves || []).slice(0, 4);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Admin Station Command Center"
        subtitle="Complete station administrative overview, employee deployment, analytics, and operational control."
        actions={
          <div className="d-flex gap-2 flex-wrap">
            <Button
              variant="warning"
              className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={() => setShowAssignDutyModal(true)}
            >
              <FaPlus /> Assign Duty
            </Button>
            <Button
              variant="primary"
              className="fw-bold rounded-pill shadow-sm d-flex align-items-center gap-2 bg-police-navy"
              onClick={() => setShowAddEmpModal(true)}
            >
              <FaUsers /> Add Employee
            </Button>
          </div>
        }
      />

      {/* Admin KPI Stat Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Total Employees" value={totalEmployees} icon={<FaUsers />} color="navy" subtitle="Full Roster Strength" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Total Officers" value={totalOfficers} icon={<FaUserShield />} color="purple" subtitle="PI, API, PSI Rank" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Total Constables" value={totalConstables} icon={<FaUserTag />} color="info" subtitle="Head & Beat Constables" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Present Today" value={presentToday} icon={<FaUserCheck />} color="success" subtitle="Verified Attendance" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Absent Today" value={absentToday} icon={<FaUserTimes />} color="danger" subtitle="Uninformed Absences" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="On Leave" value={onLeave} icon={<FaBed />} color="warning" subtitle="Sanctioned Leaves" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Night Duty" value={nightDuty} icon={<FaMoon />} color="accent" subtitle="C Shift Patrol" />
        </Col>
        <Col xs={12} sm={6} md={4} xl={3}>
          <StatCard title="Station Holidays" value={holidays.length} icon={<FaCalendarAlt />} color="primary" subtitle="Listed for 2026" />
        </Col>
      </Row>



      {/* Row 3: Leave Approvals & Holidays */}
      <Row className="g-4">
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0 d-flex align-items-center justify-content-between">
              <div>
                <h5 className="fw-bold mb-0 text-police-navy">Pending Leave Approvals</h5>
                <small className="text-muted">Officer leave applications requiring PI sanction</small>
              </div>
              <Link to="/leave" className="btn btn-sm btn-outline-warning text-dark rounded-pill">
                Leave Register →
              </Link>
            </Card.Header>
            <Card.Body className="p-4">
              {recentLeaves.map((lv) => (
                <div key={lv.id} className="p-3 mb-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <div>
                    <div className="fw-bold text-police-navy">{lv.employeeName || lv.name || "Officer"}</div>
                    <small className="text-muted d-block">{lv.leaveType} ({lv.startDate} to {lv.endDate})</small>
                    <small className="text-body-secondary fst-italic">"{lv.reason}"</small>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <StatusBadge status={lv.status} />
                    {lv.status === "Pending" && (
                      <div className="d-flex gap-1">
                        <Button variant="success" size="sm" className="rounded-circle p-1 d-flex align-items-center justify-content-center" style={{ width: "28px", height: "28px" }} onClick={() => approveLeave(lv.id)} title="Approve">
                          <FaCheck style={{ fontSize: "0.75rem" }} />
                        </Button>
                        <Button variant="danger" size="sm" className="rounded-circle p-1 d-flex align-items-center justify-content-center" style={{ width: "28px", height: "28px" }} onClick={() => rejectLeave(lv.id)} title="Reject">
                          <FaTimes style={{ fontSize: "0.75rem" }} />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0 d-flex align-items-center justify-content-between">
              <div>
                <h5 className="fw-bold mb-0 text-police-navy">Station Alerts & Upcoming Holidays</h5>
                <small className="text-muted">Dispatches & high alert orders</small>
              </div>
              <Link to="/holidays" className="btn btn-sm btn-outline-info rounded-pill">
                Calendar →
              </Link>
            </Card.Header>
            <Card.Body className="p-4">
              {holidays.map((h) => (
                <div key={h.id} className="p-2 mb-2 rounded bg-warning bg-opacity-10 border border-warning border-opacity-25 d-flex align-items-center justify-content-between">
                  <div>
                    <strong className="text-police-navy">{h.title || h.holidayName}</strong>
                    <small className="text-muted d-block">{h.date || h.holidayDate} ({h.day || "Station Holiday"})</small>
                  </div>
                  <Badge bg="warning" className="text-dark">{h.type || "Holiday"}</Badge>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modals */}
      <AssignDutyModal show={showAssignDutyModal} onHide={() => setShowAssignDutyModal(false)} />
      <MarkAttendanceModal show={showMarkAttModal} onHide={() => setShowMarkAttModal(false)} />
      <ApplyLeaveModal show={showApplyLeaveModal} onHide={() => setShowApplyLeaveModal(false)} />
      <EmployeeForm show={showAddEmpModal} onHide={() => setShowAddEmpModal(false)} />
    </motion.div>
  );
};

export default AdminDashboard;
