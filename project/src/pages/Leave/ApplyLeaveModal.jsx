import React, { useState } from "react";
import { Modal, Form, Button, Row, Col } from "react-bootstrap";
import { useData } from "../../context/DataContext";
import { FaFileAlt, FaPaperPlane } from "react-icons/fa";

const ApplyLeaveModal = ({ show, onHide }) => {
  const { employees, applyLeave } = useData();

  const [formData, setFormData] = useState({
    employeeId: employees[0]?.id || "",
    leaveType: "Casual Leave (CL)",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    reason: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.reason) {
      alert("Please state a reason for leave.");
      return;
    }
    applyLeave(formData);
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="bg-police-navy text-white">
        <Modal.Title className="fw-bold d-flex align-items-center gap-2 fs-5">
          <FaFileAlt /> Apply Official Police Leave
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="p-4">
          <Row className="g-3">
            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Select Police Officer *</Form.Label>
                <Form.Select name="employeeId" value={formData.employeeId} onChange={handleChange} required>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.rank} - {emp.buckleNumber})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Leave Type Category *</Form.Label>
                <Form.Select name="leaveType" value={formData.leaveType} onChange={handleChange}>
                  <option value="Casual Leave (CL)">Casual Leave (CL)</option>
                  <option value="Earned Leave (EL)">Earned Leave (EL)</option>
                  <option value="Medical Leave (ML)">Medical Leave (ML)</option>
                  <option value="Emergency Leave">Emergency Leave</option>
                  <option value="Special Duty Leave">Special Duty Leave</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Start Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">End Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Reason for Leave Application *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="State detailed reason for leave..."
                  required
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button variant="outline-secondary" onClick={onHide} className="rounded-pill px-4">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="warning"
            className="rounded-pill px-4 fw-bold text-police-navy shadow-sm d-flex align-items-center gap-2"
          >
            <FaPaperPlane /> Submit Application
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ApplyLeaveModal;
