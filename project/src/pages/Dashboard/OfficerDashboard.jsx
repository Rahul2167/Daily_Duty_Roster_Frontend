import React, { useState } from "react";
import { Row, Col, Card, Button, Table, Badge } from "react-bootstrap";
import {
  FaUserShield,
  FaUsers,
  FaCalendarAlt,
  FaUserCheck,
  FaClock,
  FaMoon,
  FaBell,
  FaCheck,
  FaTimes,
  FaPlus,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import AssignDutyModal from "../Duty/AssignDutyModal";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const OfficerDashboard = () => {
  const { user } = useAuth();
  const { employees, duties, attendance, leaves, approveLeave, rejectLeave } = useData();

  const [showAssignModal, setShowAssignModal] = useState(false);

  // Officer specific data (Team members: Constables)
  const constablesUnderMe = (employees || []).filter((e) => e.role === "CONSTABLE" || e.role === "ROLE_EMPLOYEE");
  const myAssignedDuty = (duties || []).find((d) =>
    (d.employeeId && (d.employeeId === user?.employeeId || String(d.employeeId) === String(user?.employeeId))) ||
    (d.officerName && typeof d.officerName === 'string' && d.officerName.includes(user?.name?.split(" ")[0] || "Sunita")) ||
    (d.employeeName && typeof d.employeeName === 'string' && d.employeeName.includes(user?.name?.split(" ")[0] || "Sunita"))
  ) || duties?.[0] || null;

  const teamAttendance = (attendance || []).filter((a) => constablesUnderMe.some((c) => c.id === a.employeeId || c.employeeId === a.employeeId));
  const teamPresentCount = teamAttendance.filter((a) => a.status === "Present" || a.status === "PRESENT" || a.status === "Late").length;

  const teamPendingLeaves = (leaves || []).filter((l) => l.status === "Pending" || l.status === "PENDING");
  const nightDutiesCount = (duties || []).filter((d) => (d.shift === "Night Shift" || (d.dutyType && d.dutyType.includes("Night")))).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title={`Officer Command Dashboard - ${user?.name}`}
        subtitle={`Designation: ${user?.rank} | Team Lead Operations`}
        actions={
          <Button
            variant="warning"
            className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
            onClick={() => setShowAssignModal(true)}
          >
            <FaPlus /> Assign Duty to Team
          </Button>
        }
      />

      {/* KPI Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} md={3}>
          <StatCard title="Constables Under Me" value={constablesUnderMe.length} icon={<FaUsers />} color="navy" subtitle="Assigned Team Members" />
        </Col>
        <Col xs={12} sm={6} md={3}>
          <StatCard title="Team Present Today" value={teamPresentCount} icon={<FaUserCheck />} color="success" subtitle="Active on Patrol" />
        </Col>
        <Col xs={12} sm={6} md={3}>
          <StatCard title="Pending Team Leaves" value={teamPendingLeaves.length} icon={<FaClock />} color="warning" subtitle="Requires Review" />
        </Col>
        <Col xs={12} sm={6} md={3}>
          <StatCard title="Night Patrol Deployments" value={nightDutiesCount} icon={<FaMoon />} color="purple" subtitle="Active Night Roster" />
        </Col>
      </Row>

      {/* Row 1: Today's Assigned Duty & Team Overview */}
      <Row className="g-4 mb-4">
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">My Today's Assigned Duty</h5>
              <small className="text-muted">Personal shift & beat orders</small>
            </Card.Header>
            <Card.Body className="p-4">
              {myAssignedDuty ? (
                <div className="p-3 rounded-3 bg-body-tertiary border">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Badge bg="primary" className="bg-police-navy fs-6">{myAssignedDuty.shift}</Badge>
                    <StatusBadge status={myAssignedDuty.status} />
                  </div>
                  <h5 className="fw-bold text-police-navy mb-1">{myAssignedDuty.dutyType}</h5>
                  <div className="fw-semibold text-primary mb-2">{myAssignedDuty.beatNumber}</div>
                  <div className="small text-muted mb-2">
                    <strong>Location:</strong> {myAssignedDuty.location} | <strong>Date:</strong> {myAssignedDuty.date}
                  </div>
                  <p className="small text-dark-emphasis mb-0 fst-italic">"{myAssignedDuty.remarks}"</p>
                </div>
              ) : (
                <div className="text-muted p-4 text-center border rounded">No duty assigned for today.</div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Constables Under Me */}
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0 d-flex align-items-center justify-content-between">
              <div>
                <h5 className="fw-bold mb-0 text-police-navy">Constables Under My Supervision</h5>
                <small className="text-muted">Assigned squad members</small>
              </div>
              <Link to="/employees" className="btn btn-sm btn-outline-primary rounded-pill">
                View Roster →
              </Link>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="table-responsive rounded-3">
                <Table hover className="table-police mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>Constable</th>
                      <th>Buckle No</th>
                      <th>Mobile</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {constablesUnderMe.slice(0, 4).map((c) => (
                      <tr key={c.id}>
                        <td className="fw-bold text-police-navy">{c.name}</td>
                        <td><Badge bg="dark">{c.buckleNumber}</Badge></td>
                        <td className="small text-muted">{c.mobile}</td>
                        <td><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Row 2: Team Leave Requests & Announcements */}
      <Row className="g-4">
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">Pending Team Leave Requests</h5>
              <small className="text-muted">Constable applications</small>
            </Card.Header>
            <Card.Body className="p-4">
              {teamPendingLeaves.length === 0 ? (
                <div className="text-muted p-4 text-center border rounded">No pending leave applications for your team.</div>
              ) : (
                teamPendingLeaves.map((lv) => (
                  <div key={lv.id} className="p-3 mb-2 rounded-3 border bg-body-tertiary d-flex justify-content-between align-items-center">
                    <div>
                      <strong className="text-police-navy">{lv.employeeName}</strong>
                      <small className="text-muted d-block">{lv.leaveType} ({lv.startDate} to {lv.endDate})</small>
                    </div>
                    <div className="d-flex gap-1">
                      <Button variant="success" size="sm" onClick={() => approveLeave(lv.id)}><FaCheck /></Button>
                      <Button variant="danger" size="sm" onClick={() => rejectLeave(lv.id)}><FaTimes /></Button>
                    </div>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">
                <FaBell className="me-2 text-warning" /> Station Announcements
              </h5>
              <small className="text-muted">Command updates</small>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="p-3 rounded bg-body-tertiary border">
                <strong className="small text-police-navy">Station Command Protocol</strong>
                <small className="text-muted d-block mt-1">Ensure all shift turnovers and daily roster updates are completed on schedule.</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <AssignDutyModal show={showAssignModal} onHide={() => setShowAssignModal(false)} />
    </motion.div>
  );
};

export default OfficerDashboard;
