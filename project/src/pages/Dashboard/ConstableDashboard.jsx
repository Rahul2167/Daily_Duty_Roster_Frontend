import React, { useState } from "react";
import { Row, Col, Card, Button, Badge } from "react-bootstrap";
import {
  FaUserCheck,
  FaFileAlt,
  FaFilePdf,
  FaMapMarkerAlt,
  FaClock,
  FaCalendarAlt,
  FaCalendarMinus,
  FaBed,
  FaShieldAlt,
  FaCheckCircle,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import MarkAttendanceModal from "../Attendance/MarkAttendanceModal";
import ApplyLeaveModal from "../Leave/ApplyLeaveModal";
import { exportToPDF } from "../../utils/pdfExport";
import { motion } from "framer-motion";

const ConstableDashboard = () => {
  const { user } = useAuth();
  const { duties, attendance, leaves, stationInfo } = useData();

  const [showMarkModal, setShowMarkModal] = useState(false);
  const [showApplyLeaveModal, setShowApplyLeaveModal] = useState(false);

  // Constable specific items with safe property access
  const myDuty = (duties || []).find((d) =>
    (d.employeeId && (d.employeeId === user?.employeeId || String(d.employeeId) === String(user?.employeeId))) ||
    (d.officerName && typeof d.officerName === 'string' && d.officerName.includes(user?.name?.split(" ")[0] || "Suresh")) ||
    (d.employeeName && typeof d.employeeName === 'string' && d.employeeName.includes(user?.name?.split(" ")[0] || "Suresh"))
  ) || duties?.[0] || null;

  const myAttendance = (attendance || []).find((a) =>
    (a.employeeId && (a.employeeId === user?.employeeId || String(a.employeeId) === String(user?.employeeId))) ||
    (a.employeeName && typeof a.employeeName === 'string' && a.employeeName.includes(user?.name?.split(" ")[0] || "Suresh"))
  ) || attendance?.[0] || null;

  const myLeaves = (leaves || []).filter((l) =>
    (l.employeeId && (l.employeeId === user?.employeeId || String(l.employeeId) === String(user?.employeeId))) ||
    (l.employeeName && typeof l.employeeName === 'string' && l.employeeName.includes(user?.name?.split(" ")[0] || "Suresh"))
  );

  const leaveBalance = 12 - myLeaves.filter((l) => l.status === "Approved" || l.status === "APPROVED").length;

  const handleDownloadDutySlip = () => {
    const columns = [
      { header: "Field", key: "field" },
      { header: "Duty Roster Specification", key: "value" },
    ];
    const data = [
      { field: "Constable Name", value: user?.name || "Constable Suresh Jadhav" },
      { field: "Buckle Number", value: user?.buckleNumber || "BC-8890" },
      { field: "Assigned Shift", value: myDuty?.shift || "Morning Shift (08:00 AM - 04:00 PM)" },
      { field: "Duty Designation", value: myDuty?.dutyType || "Beat Patrol Duty" },
      { field: "Beat Sector", value: myDuty?.beatNumber || "Beat 02 - Metro Junction" },
      { field: "Reporting Location", value: myDuty?.location || "Metro Station Gate 1 & 2" },
      { field: "Reporting Time", value: "07:45 AM Sharp" },
      { field: "Duty Date", value: myDuty?.date || new Date().toISOString().split("T")[0] },
      { field: "Special Orders", value: myDuty?.remarks || "Patrol foot overbridge & maintain public order." },
    ];

    exportToPDF("Official Constable Duty Slip & Beat Order", columns, data, stationInfo);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title={`Constable Duty Portal - ${user?.name}`}
        subtitle={`Buckle Number: ${user?.buckleNumber} | Beat Patrol Unit`}
        actions={
          <div className="d-flex gap-2 flex-wrap">
            <Button
              variant="success"
              className="fw-bold rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={() => setShowMarkModal(true)}
            >
              <FaUserCheck /> Mark Attendance
            </Button>
            <Button
              variant="warning"
              className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={() => setShowApplyLeaveModal(true)}
            >
              <FaFileAlt /> Apply Leave
            </Button>
            <Button
              variant="outline-danger"
              className="fw-bold rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={handleDownloadDutySlip}
            >
              <FaFilePdf /> Download Duty Slip
            </Button>
          </div>
        }
      />

      {/* Main Beat & Duty Banner */}
      <Card className="card-custom mb-4 border-0 shadow-sm bg-police-gradient text-white">
        <Card.Body className="p-4">
          <Row className="align-items-center g-3">
            <Col xs={12} md={8}>
              <Badge bg="warning" className="text-police-navy px-3 py-1 mb-2 fw-bold">
                TODAY'S BEAT DEPLOYMENT
              </Badge>
              <h3 className="fw-extrabold mb-1">{myDuty?.dutyType || "Beat Duty"}</h3>
              <div className="fs-5 text-warning fw-bold mb-2">
                <FaMapMarkerAlt className="me-2" /> {myDuty?.beatNumber || "Beat 02 - Metro Junction"}
              </div>
              <p className="mb-0 text-white-50 small">
                Reporting Location: <strong>{myDuty?.location || "Metro Station Gate 1 & 2"}</strong> | Reporting Time: <strong>07:45 AM</strong>
              </p>
            </Col>
            <Col xs={12} md={4} className="text-md-end">
              <div className="p-3 bg-white bg-opacity-10 rounded-3 border border-white border-opacity-25 d-inline-block text-start w-100">
                <small className="text-white-50 d-block">Assigned Shift</small>
                <div className="fw-bold fs-5 text-white">{myDuty?.shift || "Morning Shift"}</div>
                <small className="text-warning">08:00 AM - 04:00 PM</small>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Quick Summary Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} md={3}>
          <Card className="card-custom border-0 shadow-sm p-3 text-center">
            <small className="text-muted fw-bold d-block mb-1">Today's Attendance</small>
            <div className="mt-1">
              <StatusBadge status={myAttendance?.status || "Present"} />
            </div>
            <small className="text-muted d-block mt-2">Time In: {myAttendance?.timeIn || "07:58 AM"}</small>
          </Card>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Card className="card-custom border-0 shadow-sm p-3 text-center">
            <small className="text-muted fw-bold d-block mb-1">Leave Balance</small>
            <h3 className="fw-bold text-police-navy mb-0">{leaveBalance} Days</h3>
            <small className="text-success d-block mt-1">CL/EL Available</small>
          </Card>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Card className="card-custom border-0 shadow-sm p-3 text-center">
            <small className="text-muted fw-bold d-block mb-1">Weekly Off</small>
            <h5 className="fw-bold text-warning mb-0">Sunday</h5>
            <small className="text-muted d-block mt-1">Scheduled Roster Off</small>
          </Card>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Card className="card-custom border-0 shadow-sm p-3 text-center">
            <small className="text-muted fw-bold d-block mb-1">Duty Status</small>
            <h5 className="fw-bold text-success mb-0">Active Patrol</h5>
            <small className="text-muted d-block mt-1">Precinct 04</small>
          </Card>
        </Col>
      </Row>

      {/* My Leave Applications & Announcements */}
      <Row className="g-4">
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0 d-flex align-items-center justify-content-between">
              <h5 className="fw-bold mb-0 text-police-navy">My Leave Applications</h5>
              <Button variant="outline-warning" size="sm" className="rounded-pill text-dark" onClick={() => setShowApplyLeaveModal(true)}>
                + Apply Leave
              </Button>
            </Card.Header>
            <Card.Body className="p-4">
              {myLeaves.length === 0 ? (
                <div className="text-muted p-4 text-center border rounded">No leave requests applied recently.</div>
              ) : (
                myLeaves.map((l) => (
                  <div key={l.id} className="p-3 mb-2 rounded-3 border bg-body-tertiary d-flex justify-content-between align-items-center">
                    <div>
                      <strong className="text-police-navy">{l.leaveType}</strong>
                      <small className="text-muted d-block">{l.startDate} to {l.endDate}</small>
                      <small className="text-body-secondary fst-italic">"{l.reason}"</small>
                    </div>
                    <StatusBadge status={l.status} />
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">Station Alerts & Orders</h5>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="p-3 rounded-3 border bg-body-tertiary">
                <strong className="small text-police-navy">General Duty Guidelines</strong>
                <small className="text-muted d-block mt-1">Please report to your designated beat on time and mark your attendance daily.</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <MarkAttendanceModal show={showMarkModal} onHide={() => setShowMarkModal(false)} />
      <ApplyLeaveModal show={showApplyLeaveModal} onHide={() => setShowApplyLeaveModal(false)} />
    </motion.div>
  );
};

export default ConstableDashboard;
