import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Tab, Nav } from "react-bootstrap";
import {
  FaChartBar,
  FaFilePdf,
  FaFileCsv,
  FaFilter,
  FaPrint,
  FaChartPie,
  FaChartLine,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import MonthlyBarChart from "../../components/Charts/MonthlyBarChart";
import DutyDistributionChart from "../../components/Charts/DutyDistributionChart";
import AnalyticsLineChart from "../../components/Charts/AnalyticsLineChart";
import { exportToCSV } from "../../utils/csvExport";
import { exportToPDF } from "../../utils/pdfExport";
import { motion } from "framer-motion";

const Reports = () => {
  const { employees, duties, attendance, leaves, stationInfo } = useData();

  const [startDate, setStartDate] = useState("2026-08-01");
  const [endDate, setEndDate] = useState("2026-08-31");
  const [department, setDepartment] = useState("ALL");

  const handleExportAttendancePDF = () => {
    const columns = [
      { header: "Officer Name", key: "employeeName" },
      { header: "Buckle No", key: "buckleNumber" },
      { header: "Date", key: "date" },
      { header: "Status", key: "status" },
      { header: "Time In", key: "timeIn" },
      { header: "Time Out", key: "timeOut" },
    ];
    exportToPDF("Official Station Attendance Report", columns, attendance, stationInfo);
  };

  const handleExportAttendanceCSV = () => {
    exportToCSV(attendance, "Attendance_Report.csv");
  };

  const handleExportDutyPDF = () => {
    const columns = [
      { header: "Officer", key: "officerName" },
      { header: "Shift", key: "shift" },
      { header: "Duty Type", key: "dutyType" },
      { header: "Beat", key: "beatNumber" },
      { header: "Date", key: "date" },
      { header: "Status", key: "status" },
    ];
    exportToPDF("Police Duty Deployment Roster Report", columns, duties, stationInfo);
  };

  const handleExportLeavePDF = () => {
    const columns = [
      { header: "Employee", key: "employeeName" },
      { header: "Category", key: "leaveType" },
      { header: "Start Date", key: "startDate" },
      { header: "End Date", key: "endDate" },
      { header: "Status", key: "status" },
      { header: "Approved By", key: "approvedBy" },
    ];
    exportToPDF("Station Leave Audit Report", columns, leaves, stationInfo);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Reports & Analytics Center"
        subtitle="Generate official station attendance reports, leave audit statements, and duty analytics."
        breadcrumbs={[{ label: "Reports" }]}
      />

      {/* Date & Filter Parameters */}
      <Card className="card-custom mb-4 border-0 shadow-sm">
        <Card.Body className="p-3">
          <Row className="g-3 align-items-center">
            <Col xs={12} sm={4} lg={3}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted mb-1">Start Date</Form.Label>
                <Form.Control
                  type="date"
                  size="sm"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-3"
                />
              </Form.Group>
            </Col>
            <Col xs={12} sm={4} lg={3}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted mb-1">End Date</Form.Label>
                <Form.Control
                  type="date"
                  size="sm"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-3"
                />
              </Form.Group>
            </Col>
            <Col xs={12} sm={4} lg={3}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted mb-1">Department</Form.Label>
                <Form.Select
                  size="sm"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="rounded-3"
                >
                  <option value="ALL">All Station Wings</option>
                  <option value="Law & Order">Law & Order</option>
                  <option value="Crime Branch">Crime Branch</option>
                  <option value="Cyber Cell">Cyber Cell</option>
                  <option value="Traffic">Traffic</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col xs={12} lg={3} className="text-lg-end mt-lg-4">
              <Button variant="police-navy" className="btn-primary rounded-pill size-sm px-3 fw-bold bg-police-navy">
                <FaFilter /> Apply Date Filter
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tabbed Report Dashboard */}
      <Tab.Container defaultActiveKey="attendance-report">
        <Card className="card-custom border-0 shadow-sm mb-4">
          <Card.Header className="bg-body border-bottom p-3">
            <Nav variant="pills" className="gap-2">
              <Nav.Item>
                <Nav.Link eventKey="attendance-report" className="rounded-pill fw-semibold">
                  Attendance Report
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="duty-report" className="rounded-pill fw-semibold">
                  Duty Deployment Report
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="leave-report" className="rounded-pill fw-semibold">
                  Leave Audit Report
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="analytics-overview" className="rounded-pill fw-semibold">
                  Analytics & Visual Charts
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Card.Header>

          <Card.Body className="p-4">
            <Tab.Content>
              {/* Attendance Report Tab */}
              <Tab.Pane eventKey="attendance-report">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold text-police-navy mb-0">Station Attendance Summary</h5>
                  <div className="d-flex gap-2">
                    <Button variant="outline-success" size="sm" className="rounded-pill" onClick={handleExportAttendanceCSV}>
                      <FaFileCsv /> Export CSV
                    </Button>
                    <Button variant="outline-danger" size="sm" className="rounded-pill" onClick={handleExportAttendancePDF}>
                      <FaFilePdf /> Download PDF Report
                    </Button>
                  </div>
                </div>

                <Row className="g-4 mb-4">
                  <Col xs={12} lg={8}>
                    <MonthlyBarChart />
                  </Col>
                  <Col xs={12} lg={4}>
                    <div className="p-4 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center">
                      <h6 className="fw-bold text-police-navy mb-3">Key Performance Highlights</h6>
                      <div className="mb-2">
                        <small className="text-muted d-block">Monthly Muster Accuracy</small>
                        <strong className="fs-5 text-success">95.4%</strong>
                      </div>
                      <div className="mb-2">
                        <small className="text-muted d-block">On-Time Shift Arrivals</small>
                        <strong className="fs-5 text-primary">91.8%</strong>
                      </div>
                      <div>
                        <small className="text-muted d-block">Uninformed Absences</small>
                        <strong className="fs-5 text-danger">1 Officer</strong>
                      </div>
                    </div>
                  </Col>
                </Row>
              </Tab.Pane>

              {/* Duty Report Tab */}
              <Tab.Pane eventKey="duty-report">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold text-police-navy mb-0">Duty Roster Deployment Audit</h5>
                  <Button variant="outline-danger" size="sm" className="rounded-pill" onClick={handleExportDutyPDF}>
                    <FaFilePdf /> Download PDF Roster
                  </Button>
                </div>
                <Row className="g-4">
                  <Col xs={12} lg={6}>
                    <DutyDistributionChart dutiesData={duties} />
                  </Col>
                  <Col xs={12} lg={6}>
                    <AnalyticsLineChart />
                  </Col>
                </Row>
              </Tab.Pane>

              {/* Leave Report Tab */}
              <Tab.Pane eventKey="leave-report">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold text-police-navy mb-0">Officer Leave Audit Statement</h5>
                  <Button variant="outline-danger" size="sm" className="rounded-pill" onClick={handleExportLeavePDF}>
                    <FaFilePdf /> Download PDF Statement
                  </Button>
                </div>
                <p className="text-muted small mb-4">
                  Audit report summarizing all sanctioned, pending, and declined leave requests for Precinct 04.
                </p>
                <Row className="g-3">
                  {leaves.map((l) => (
                    <Col xs={12} md={6} key={l.id}>
                      <div className="p-3 rounded-3 border bg-body-tertiary">
                        <div className="d-flex justify-content-between">
                          <strong className="text-police-navy">{l.employeeName}</strong>
                          <span className="badge bg-secondary">{l.leaveType}</span>
                        </div>
                        <small className="text-muted d-block mt-1">
                          Dates: {l.startDate} to {l.endDate}
                        </small>
                        <small className="text-body-secondary d-block mt-1">Reason: "{l.reason}"</small>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Tab.Pane>

              {/* Analytics Overview */}
              <Tab.Pane eventKey="analytics-overview">
                <h5 className="fw-bold text-police-navy mb-3">Precision Analytics Overview</h5>
                <Row className="g-4">
                  <Col xs={12} lg={6}>
                    <Card className="border p-3">
                      <h6>Duty Roster Completion Efficiency</h6>
                      <AnalyticsLineChart />
                    </Card>
                  </Col>
                  <Col xs={12} lg={6}>
                    <Card className="border p-3">
                      <h6>Manpower Duty Allocation</h6>
                      <DutyDistributionChart dutiesData={duties} />
                    </Card>
                  </Col>
                </Row>
              </Tab.Pane>
            </Tab.Content>
          </Card.Body>
        </Card>
      </Tab.Container>
    </motion.div>
  );
};

export default Reports;
