import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Row, Col, Card, Button, Badge, Tab, Nav } from "react-bootstrap";
import {
  FaUserShield,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCalendarCheck,
  FaFileAlt,
  FaArrowLeft,
  FaIdBadge,
  FaTint,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import { motion } from "framer-motion";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, duties, attendance, leaves } = useData();

  const officer = employees.find((e) => e.id === id) || employees[0];

  const currentDuty = duties.find((d) => d.officerId === officer?.id || d.officerName === officer?.name);
  const officerAttendance = attendance.filter((a) => a.employeeId === officer?.id);
  const officerLeaves = leaves.filter((l) => l.employeeId === officer?.id);

  if (!officer) {
    return (
      <div className="p-4 text-center">
        <h4>Officer profile not found.</h4>
        <Button variant="primary" onClick={() => navigate("/employees")}>
          Back to Directory
        </Button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Officer Service Profile"
        subtitle={`Official record file for ${officer.name} (${officer.buckleNumber})`}
        breadcrumbs={[{ label: "Employees", path: "/employees" }, { label: officer.name }]}
        actions={
          <Button
            variant="outline-secondary"
            className="rounded-pill d-flex align-items-center gap-2"
            onClick={() => navigate("/employees")}
          >
            <FaArrowLeft /> Back to Directory
          </Button>
        }
      />

      <Row className="g-4">
        {/* Profile Card Sidebar */}
        <Col xs={12} lg={4}>
          <Card className="card-custom border-0 shadow-sm text-center p-4">
            <div className="position-relative d-inline-block mx-auto mb-3">
              <div
                className="rounded-circle bg-police-navy text-warning border border-4 border-warning shadow d-flex align-items-center justify-content-center mx-auto"
                style={{ width: "110px", height: "110px", fontSize: "2.8rem" }}
              >
                <FaUserShield />
              </div>
              <div className="position-absolute bottom-0 end-0">
                <StatusBadge status={officer.status} />
              </div>
            </div>

            <h4 className="fw-bold text-police-navy mb-1">{officer.name}</h4>
            <div className="fw-semibold text-muted mb-2">{officer.rank}</div>
            <Badge bg="dark" className="fs-6 px-3 py-2 rounded-pill mb-3">
              Buckle No: {officer.buckleNumber}
            </Badge>

            <div className="d-flex justify-content-center gap-2 mb-3">
              <Badge bg="primary" className="bg-police-navy px-3 py-1">
                {officer.department}
              </Badge>
              <Badge bg="danger" className="px-3 py-1">
                <FaTint className="me-1" /> Blood: {officer.bloodGroup || "O+"}
              </Badge>
            </div>

            <hr />

            <div className="text-start small text-muted space-y-2">
              <div className="mb-2">
                <FaIdBadge className="me-2 text-police-navy" /> <strong>Employee ID:</strong> {officer.id}
              </div>
              <div className="mb-2">
                <FaPhone className="me-2 text-police-navy" /> <strong>Mobile:</strong> {officer.mobile}
              </div>
              <div className="mb-2">
                <FaEnvelope className="me-2 text-police-navy" /> <strong>Email:</strong> {officer.email || "--"}
              </div>
              <div className="mb-2">
                <FaCalendarCheck className="me-2 text-police-navy" /> <strong>Joined:</strong> {officer.joiningDate || "2018-05-10"}
              </div>
              <div className="mb-2">
                <FaMapMarkerAlt className="me-2 text-police-navy" /> <strong>Address:</strong> {officer.address || "Police Quarters"}
              </div>
            </div>
          </Card>
        </Col>

        {/* Detailed Tabs */}
        <Col xs={12} lg={8}>
          <Tab.Container defaultActiveKey="duty">
            <Card className="card-custom border-0 shadow-sm">
              <Card.Header className="bg-body border-bottom p-3">
                <Nav variant="pills" className="gap-2">
                  <Nav.Item>
                    <Nav.Link eventKey="duty" className="rounded-pill fw-semibold">
                      <FaUserShield className="me-2" /> Current Duty Assignment
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="attendance" className="rounded-pill fw-semibold">
                      <FaCalendarCheck className="me-2" /> Attendance History
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="leaves" className="rounded-pill fw-semibold">
                      <FaFileAlt className="me-2" /> Leave Record
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Header>

              <Card.Body className="p-4">
                <Tab.Content>
                  {/* Current Duty Tab */}
                  <Tab.Pane eventKey="duty">
                    <h5 className="fw-bold text-police-navy mb-3">Active Duty Details</h5>
                    {currentDuty ? (
                      <div className="p-3 bg-body-tertiary rounded-3 border">
                        <Row className="g-3">
                          <Col xs={12} sm={6}>
                            <small className="text-muted d-block">Assigned Shift</small>
                            <strong className="text-police-navy">{currentDuty.shift}</strong>
                          </Col>
                          <Col xs={12} sm={6}>
                            <small className="text-muted d-block">Duty Type</small>
                            <strong className="text-police-navy">{currentDuty.dutyType}</strong>
                          </Col>
                          <Col xs={12} sm={6}>
                            <small className="text-muted d-block">Beat / Patrol Sector</small>
                            <strong>{currentDuty.beatNumber || "Beat 1"}</strong>
                          </Col>
                          <Col xs={12} sm={6}>
                            <small className="text-muted d-block">Location / Point</small>
                            <strong>{currentDuty.location}</strong>
                          </Col>
                          <Col xs={12}>
                            <small className="text-muted d-block">Special Instructions</small>
                            <p className="mb-0 text-muted fst-italic">"{currentDuty.remarks || "Maintain vigil."}"</p>
                          </Col>
                        </Row>
                      </div>
                    ) : (
                      <p className="text-muted">No active duty assigned for today.</p>
                    )}
                  </Tab.Pane>

                  {/* Attendance History Tab */}
                  <Tab.Pane eventKey="attendance">
                    <h5 className="fw-bold text-police-navy mb-3">Recent Attendance Logs</h5>
                    {officerAttendance.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table table-hover align-middle">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Check-In</th>
                              <th>Check-Out</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {officerAttendance.map((a) => (
                              <tr key={a.id}>
                                <td>{a.attendanceDate || a.date}</td>
                                <td>{a.checkInTime || a.timeIn}</td>
                                <td>{a.checkOutTime || a.timeOut}</td>
                                <td><StatusBadge status={a.status} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-muted">No attendance logs registered.</p>
                    )}
                  </Tab.Pane>

                  {/* Leave Record Tab */}
                  <Tab.Pane eventKey="leaves">
                    <h5 className="fw-bold text-police-navy mb-3">Officer Leave History</h5>
                    {officerLeaves.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table table-hover align-middle">
                          <thead>
                            <tr>
                              <th>Type</th>
                              <th>Dates</th>
                              <th>Reason</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {officerLeaves.map((l) => (
                              <tr key={l.id}>
                                <td>{l.leaveType}</td>
                                <td>{l.startDate} to {l.endDate}</td>
                                <td>{l.reason}</td>
                                <td><StatusBadge status={l.status} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-muted">No leave applications found.</p>
                    )}
                  </Tab.Pane>
                </Tab.Content>
              </Card.Body>
            </Card>
          </Tab.Container>
        </Col>
      </Row>
    </motion.div>
  );
};

export default EmployeeProfile;
