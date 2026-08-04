import React, { useState } from "react";
import { Row, Col, Card, Button, Table, Badge, Modal, Form } from "react-bootstrap";
import {
  FaFolderOpen,
  FaClock,
  FaCheckCircle,
  FaPlus,
  FaFileAlt,
  FaSearch,
  FaShieldAlt,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const DataEntryDashboard = () => {
  const { user } = useAuth();
  const { crimeRecords, addCrimeRecord } = useData();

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

  const totalCases = crimeRecords.length;
  const pendingCases = crimeRecords.filter((c) => c.status === "Pending Entry").length;
  const completedCases = crimeRecords.filter((c) => c.status === "Completed").length;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newRecord.complainantName) return;
    addCrimeRecord(newRecord);
    setShowAddModal(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="CCTNS & Data Entry Command Center"
        subtitle={`Operator: ${user?.name} | Crime & FIR Data Portal`}
        actions={
          <Button
            variant="warning"
            className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
            onClick={() => setShowAddModal(true)}
          >
            <FaPlus /> New CCTNS Crime Entry
          </Button>
        }
      />

      {/* Stat Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} md={4}>
          <StatCard title="Today's Cases Registered" value={totalCases} icon={<FaFolderOpen />} color="navy" subtitle="Active FIR Log" />
        </Col>
        <Col xs={12} sm={6} md={4}>
          <StatCard title="Pending Entry Sync" value={pendingCases} icon={<FaClock />} color="warning" subtitle="Awaiting Digitization" />
        </Col>
        <Col xs={12} sm={6} md={4}>
          <StatCard title="Completed Entries" value={completedCases} icon={<FaCheckCircle />} color="success" subtitle="Synced to State CCTNS" />
        </Col>
      </Row>

      {/* Recent CCTNS Crime Register Table */}
      <Card className="card-custom border-0 shadow-sm mb-4">
        <Card.Header className="bg-body border-0 pt-4 px-4 pb-0 d-flex align-items-center justify-content-between">
          <div>
            <h5 className="fw-bold mb-0 text-police-navy">CCTNS Crime Register Logs</h5>
            <small className="text-muted">Recent FIR entries digitized into system</small>
          </div>
          <Link to="/cctns-records" className="btn btn-sm btn-outline-primary rounded-pill">
            View All CCTNS Records →
          </Link>
        </Card.Header>
        <Card.Body className="p-4">
          <div className="table-responsive rounded-3">
            <Table hover className="table-police mb-0 align-middle">
              <thead>
                <tr>
                  <th>FIR Number</th>
                  <th>Crime Category</th>
                  <th>Complainant Name</th>
                  <th>Incident Date</th>
                  <th>Investigating Officer</th>
                  <th>IPC Sections</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {crimeRecords.map((c) => (
                  <tr key={c.id}>
                    <td><Badge bg="dark">{c.firNumber}</Badge></td>
                    <td className="fw-bold text-police-navy">{c.crimeCategory}</td>
                    <td>{c.complainantName}</td>
                    <td className="small text-muted">{c.incidentDate}</td>
                    <td className="small text-muted">{c.investigatingOfficer}</td>
                    <td><Badge bg="secondary">{c.ipcSections}</Badge></td>
                    <td><StatusBadge status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Add CCTNS Crime Record Modal */}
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
                    <option value="Missing Person Log">Missing Person Log</option>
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
                    placeholder="Full name..."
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

              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">Investigating Officer</Form.Label>
                  <Form.Select
                    value={newRecord.investigatingOfficer}
                    onChange={(e) => setNewRecord({ ...newRecord, investigatingOfficer: e.target.value })}
                  >
                    <option value="PSI Sunita Deshmukh">PSI Sunita Deshmukh</option>
                    <option value="Inspector Priya Varma">Inspector Priya Varma</option>
                    <option value="API Vikram Patil">API Vikram Patil</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">IPC / Legal Sections</Form.Label>
                  <Form.Control
                    type="text"
                    value={newRecord.ipcSections}
                    onChange={(e) => setNewRecord({ ...newRecord, ipcSections: e.target.value })}
                    placeholder="e.g. IPC 379, 420"
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted">Incident Location Details</Form.Label>
                  <Form.Control
                    type="text"
                    value={newRecord.location}
                    onChange={(e) => setNewRecord({ ...newRecord, location: e.target.value })}
                    placeholder="Location address..."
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

export default DataEntryDashboard;
