import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Badge, Tab, Nav } from "react-bootstrap";
import {
  FaCalendarPlus,
  FaCalendarAlt,
  FaTable,
  FaEdit,
  FaTrash,
  FaFilter,
  FaFileCsv,
  FaFilePdf,
  FaClock,
  FaClipboardList,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import DataTable from "../../components/DataTable";
import AssignDutyModal from "./AssignDutyModal";
import DailyAllocationRoster from "./DailyAllocationRoster";
import ConfirmationModal from "../../components/ConfirmationModal";
import { exportToCSV } from "../../utils/csvExport";
import { exportToPDF } from "../../utils/pdfExport";
import { motion } from "framer-motion";

const DutyManagement = () => {
  const { user } = useAuth();
  const { duties, deleteDuty, stationInfo } = useData();

  const formattedRole = (user?.role || "ADMIN").replace(/^ROLE_/, "").toUpperCase();
  const isConstable = formattedRole === "CONSTABLE" || formattedRole === "EMPLOYEE";

  const [activeTab, setActiveTab] = useState("daily-allocation"); // 'daily-allocation', 'table', 'calendar'
  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [dutyTypeFilter, setDutyTypeFilter] = useState("ALL");

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editingDuty, setEditingDuty] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const filteredDuties = (duties || []).filter((d) => {
    if (!d) return false;
    if (shiftFilter !== "ALL" && (!d.shift || !d.shift.toLowerCase().includes(shiftFilter.toLowerCase()))) return false;
    if (dutyTypeFilter !== "ALL" && d.dutyType !== dutyTypeFilter) return false;
    return true;
  });

  const handleExportCSV = () => {
    const data = filteredDuties.map((d) => ({
      "Duty ID": d.id,
      Officer: d.officerName,
      Rank: d.rank,
      "Buckle Number": d.buckleNumber,
      Shift: d.shift,
      "Duty Type": d.dutyType,
      "Beat Location": d.beatNumber,
      Date: d.date,
      Status: d.status,
    }));
    exportToCSV(data, "Police_Duty_Roster.csv");
  };

  const handleExportPDF = () => {
    const columns = [
      { header: "Duty ID", key: "id" },
      { header: "Officer", key: "officerName" },
      { header: "Shift", key: "shift" },
      { header: "Duty Type", key: "dutyType" },
      { header: "Beat", key: "beatNumber" },
      { header: "Date", key: "date" },
      { header: "Status", key: "status" },
    ];
    exportToPDF("Police Duty Roster Assignments", columns, filteredDuties, stationInfo);
  };

  const baseColumns = [
    {
      header: "Officer",
      key: "officerName",
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-bold text-police-navy">{row.officerName}</div>
          <small className="text-muted">
            {row.rank} ({row.buckleNumber})
          </small>
        </div>
      ),
    },
    {
      header: "Shift",
      key: "shift",
      sortable: true,
      render: (row) => (
        <Badge bg="primary" className="bg-police-navy px-3 py-1">
          {row.shift}
        </Badge>
      ),
    },
    {
      header: "Duty Type",
      key: "dutyType",
      sortable: true,
      render: (row) => <span className="fw-semibold text-body">{row.dutyType}</span>,
    },
    {
      header: "Beat / Location",
      key: "beatNumber",
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-semibold text-primary">{row.beatNumber}</div>
          <small className="text-muted">{row.location}</small>
        </div>
      ),
    },
    {
      header: "Date",
      key: "date",
      sortable: true,
      render: (row) => <span className="small text-muted fw-medium">{row.date}</span>,
    },
    {
      header: "Status",
      key: "status",
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const tableColumns = isConstable
    ? baseColumns
    : [
        ...baseColumns,
        {
          header: "Actions",
          key: "actions",
          render: (row) => (
            <div className="d-flex gap-1">
              <Button
                variant="outline-primary"
                size="sm"
                className="rounded-circle p-1 d-flex align-items-center justify-content-center"
                style={{ width: "30px", height: "30px" }}
                onClick={() => {
                  setEditingDuty(row);
                  setShowAssignModal(true);
                }}
                title="Edit Assignment"
              >
                <FaEdit />
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                className="rounded-circle p-1 d-flex align-items-center justify-content-center"
                style={{ width: "30px", height: "30px" }}
                onClick={() => setDeletingId(row.id)}
                title="Cancel Duty"
              >
                <FaTrash />
              </Button>
            </div>
          ),
        },
      ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Duty Roster & Allocation Management"
        subtitle="Daily allocation sheet (Dainik Batwada), officer-writer deployments, and beat patrolling."
        breadcrumbs={[{ label: "Duty Management" }]}
        actions={
          !isConstable ? (
            <div className="d-flex gap-2 flex-wrap">
              <Button
                variant="warning"
                className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
                onClick={() => {
                  setEditingDuty(null);
                  setShowAssignModal(true);
                }}
              >
                <FaCalendarPlus /> Assign New Duty
              </Button>
            </div>
          ) : null
        }
      />

      {/* Main Roster View Tabs */}
      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k || "daily-allocation")}>
        <Card className="card-custom border-0 shadow-sm mb-4">
          <Card.Header className="bg-body border-bottom p-3">
            <Nav variant="pills" className="gap-2">
              <Nav.Item>
                <Nav.Link eventKey="daily-allocation" className="rounded-pill fw-bold">
                  <FaClipboardList className="me-2" /> Daily Allocation Roster Sheet (Dainik Batwada)
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="table" className="rounded-pill fw-semibold">
                  <FaTable className="me-2" /> Duty Roster Matrix Table
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="calendar" className="rounded-pill fw-semibold">
                  <FaCalendarAlt className="me-2" /> Shift Roster Grid
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Card.Header>

          <Card.Body className="p-4">
            <Tab.Content>
              {/* Daily Allocation Roster Sheet (Dainik Batwada) */}
              <Tab.Pane eventKey="daily-allocation">
                <DailyAllocationRoster />
              </Tab.Pane>

              {/* Duty Roster Matrix Table */}
              <Tab.Pane eventKey="table">
                {/* Filters */}
                <Card className="card-custom mb-4 border-0 shadow-sm">
                  <Card.Body className="p-3">
                    <Row className="g-3 align-items-center">
                      <Col xs={12} sm={6} md={4}>
                        <Form.Group>
                          <Form.Label className="small fw-bold text-muted mb-1">
                            <FaFilter className="me-1" /> Filter Shift
                          </Form.Label>
                          <Form.Select
                            size="sm"
                            value={shiftFilter}
                            onChange={(e) => setShiftFilter(e.target.value)}
                            className="rounded-3"
                          >
                            <option value="ALL">All Shifts</option>
                            <option value="Morning">Morning Shift</option>
                            <option value="Evening">Evening Shift</option>
                            <option value="Night">Night Shift</option>
                            <option value="Beat">Beat Patrol</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      <Col xs={12} sm={6} md={4}>
                        <Form.Group>
                          <Form.Label className="small fw-bold text-muted mb-1">Filter Duty Type</Form.Label>
                          <Form.Select
                            size="sm"
                            value={dutyTypeFilter}
                            onChange={(e) => setDutyTypeFilter(e.target.value)}
                            className="rounded-3"
                          >
                            <option value="ALL">All Duty Types</option>
                            <option value="Beat Duty">Beat Duty</option>
                            <option value="CCTNS Incharge">CCTNS Incharge</option>
                            <option value="Crime Writer">Crime Writer</option>
                            <option value="Wireless & PCR Patrol">Wireless & PCR Patrol</option>
                            <option value="Driver">Driver</option>
                            <option value="Court Duty">Court Duty</option>
                            <option value="Law & Order Incharge">Law & Order Incharge</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      <Col xs={12} md={4} className="text-md-end mt-md-4">
                        <Button
                          variant="link"
                          size="sm"
                          className="text-police-navy p-0 text-decoration-none fw-semibold"
                          onClick={() => {
                            setShiftFilter("ALL");
                            setDutyTypeFilter("ALL");
                          }}
                        >
                          Reset Roster Filters
                        </Button>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>

                <DataTable
                  columns={tableColumns}
                  data={filteredDuties}
                  searchable={true}
                  searchPlaceholder="Search officer, shift, beat location..."
                  itemsPerPage={8}
                />
              </Tab.Pane>

              {/* Shift Roster Grid View */}
              <Tab.Pane eventKey="calendar">
                <Row className="g-3">
                  {filteredDuties.map((d) => (
                    <Col xs={12} md={6} lg={4} key={d.id}>
                      <Card className="border shadow-sm h-100 rounded-3">
                        <Card.Body className="p-3">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <Badge bg="primary" className="bg-police-navy">
                              {d.shift}
                            </Badge>
                            <StatusBadge status={d.status} />
                          </div>
                          <h6 className="fw-bold text-police-navy mb-1">{d.officerName}</h6>
                          <small className="text-muted d-block mb-2">
                            {d.rank} ({d.buckleNumber})
                          </small>

                          <div className="p-2 rounded bg-body-tertiary small mb-2 border">
                            <div><strong>Duty:</strong> {d.dutyType}</div>
                            <div><strong>Location:</strong> {d.beatNumber}</div>
                            <div><strong>Date:</strong> {d.date}</div>
                          </div>

                          <p className="small text-muted fst-italic mb-0">"{d.remarks}"</p>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Tab.Pane>
            </Tab.Content>
          </Card.Body>
        </Card>
      </Tab.Container>

      {/* Modal */}
      <AssignDutyModal
        show={showAssignModal}
        onHide={() => setShowAssignModal(false)}
        dutyToEdit={editingDuty}
      />

      <ConfirmationModal
        show={!!deletingId}
        onHide={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteDuty(deletingId);
        }}
        title="Cancel Duty Assignment"
        message="Are you sure you want to cancel this duty assignment?"
        confirmText="Cancel Assignment"
        confirmVariant="danger"
      />
    </motion.div>
  );
};

export default DutyManagement;
