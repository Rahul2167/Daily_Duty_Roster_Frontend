import React, { useState } from "react";
import { Card, Button, Form, Badge, Table, Modal, Row, Col } from "react-bootstrap";
import { FaShieldAlt, FaPlus, FaSearch, FaFileCsv, FaFilePdf } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import DataTable from "../../components/DataTable";
import { exportToCSV } from "../../utils/csvExport";
import { exportToPDF } from "../../utils/pdfExport";
import { motion } from "framer-motion";

const CCTNSRecords = () => {
  const { user } = useAuth();
  const { crimeRecords, addCrimeRecord, stationInfo } = useData();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newRecord, setNewRecord] = useState({
    firNumber: `FIR/${Math.floor(100 + Math.random() * 900)}/2026`,
    crimeCategory: "Theft & Burglary",
    complainantName: "",
    incidentDate: new Date().toISOString().split("T")[0],
    location: "Metro City Zone 1",
    investigatingOfficer: "PSI Sunita Deshmukh",
    status: "Pending Entry",
    ipcSections: "IPC 379",
    operatorName: user?.name || "Ananya Kulkarni",
  });

  const handleExportCSV = () => {
    exportToCSV(crimeRecords, "CCTNS_Crime_Register.csv");
  };

  const handleExportPDF = () => {
    const columns = [
      { header: "FIR Number", key: "firNumber" },
      { header: "Category", key: "crimeCategory" },
      { header: "Complainant", key: "complainantName" },
      { header: "Date", key: "incidentDate" },
      { header: "IO Officer", key: "investigatingOfficer" },
      { header: "IPC Sections", key: "ipcSections" },
      { header: "Status", key: "status" },
    ];
    exportToPDF("CCTNS Official Crime Register", columns, crimeRecords, stationInfo);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newRecord.complainantName) return;
    addCrimeRecord(newRecord);
    setShowAddModal(false);
  };

  const tableColumns = [
    {
      header: "FIR Number",
      key: "firNumber",
      sortable: true,
      render: (row) => <Badge bg="dark" className="px-2 py-1">{row.firNumber}</Badge>,
    },
    {
      header: "Crime Category",
      key: "crimeCategory",
      sortable: true,
      render: (row) => <span className="fw-bold text-police-navy">{row.crimeCategory}</span>,
    },
    {
      header: "Complainant",
      key: "complainantName",
      sortable: true,
      render: (row) => <span className="fw-medium">{row.complainantName}</span>,
    },
    {
      header: "Incident Date",
      key: "incidentDate",
      sortable: true,
      render: (row) => <span className="small text-muted">{row.incidentDate}</span>,
    },
    {
      header: "Investigating Officer",
      key: "investigatingOfficer",
      sortable: true,
      render: (row) => <span className="small text-primary">{row.investigatingOfficer}</span>,
    },
    {
      header: "IPC Sections",
      key: "ipcSections",
      render: (row) => <Badge bg="secondary">{row.ipcSections}</Badge>,
    },
    {
      header: "Status",
      key: "status",
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="CCTNS Crime Register & FIR Records"
        subtitle="Digitized Crime and Criminal Tracking Network & Systems record management."
        breadcrumbs={[{ label: "CCTNS Records" }]}
        actions={
          <div className="d-flex gap-2">
            <Button variant="outline-success" className="rounded-pill shadow-sm" onClick={handleExportCSV}>
              <FaFileCsv /> Export CSV
            </Button>
            <Button variant="outline-danger" className="rounded-pill shadow-sm" onClick={handleExportPDF}>
              <FaFilePdf /> Export PDF
            </Button>
            <Button
              variant="warning"
              className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={() => setShowAddModal(true)}
            >
              <FaPlus /> New FIR Entry
            </Button>
          </div>
        }
      />

      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4">
          <DataTable
            columns={tableColumns}
            data={crimeRecords}
            searchable={true}
            searchPlaceholder="Search FIR number, complainant, crime category..."
            itemsPerPage={8}
          />
        </Card.Body>
      </Card>

      {/* Add Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg" centered backdrop="static">
        <Modal.Header closeButton className="bg-police-navy text-white">
          <Modal.Title className="fw-bold fs-5">New CCTNS Crime Record Entry</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddSubmit}>
          <Modal.Body className="p-4">
            <Row className="g-3">
              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">FIR Number *</Form.Label>
                  <Form.Control
                    type="text"
                    value={newRecord.firNumber}
                    onChange={(e) => setNewRecord({ ...newRecord, firNumber: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">Crime Category *</Form.Label>
                  <Form.Select
                    value={newRecord.crimeCategory}
                    onChange={(e) => setNewRecord({ ...newRecord, crimeCategory: e.target.value })}
                  >
                    <option value="Theft & Burglary">Theft & Burglary</option>
                    <option value="Cyber Financial Fraud">Cyber Financial Fraud</option>
                    <option value="Vehicle Theft">Vehicle Theft</option>
                    <option value="Assault / Public Offense">Assault / Public Offense</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">Complainant Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={newRecord.complainantName}
                    onChange={(e) => setNewRecord({ ...newRecord, complainantName: e.target.value })}
                    placeholder="Complainant full name"
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">Incident Date *</Form.Label>
                  <Form.Control
                    type="date"
                    value={newRecord.incidentDate}
                    onChange={(e) => setNewRecord({ ...newRecord, incidentDate: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)} className="rounded-pill px-4">
              Cancel
            </Button>
            <Button type="submit" variant="warning" className="rounded-pill px-4 fw-bold text-police-navy">
              Save CCTNS Entry
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </motion.div>
  );
};

export default CCTNSRecords;
