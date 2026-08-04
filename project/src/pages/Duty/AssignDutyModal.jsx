import React, { useState } from "react";
import { Modal, Form, Button, Row, Col } from "react-bootstrap";
import { useData } from "../../context/DataContext";
import { FaCalendarPlus, FaSave } from "react-icons/fa";

const AssignDutyModal = ({ show, onHide, dutyToEdit }) => {
  const { employees, assignDuty, updateDuty } = useData();

  const [formData, setFormData] = useState({
    officerId: employees[0]?.id || "",
    shift: "Morning Shift",
    dutyType: "Beat Duty",
    beatNumber: "Beat 01 - Commercial Center",
    date: new Date().toISOString().split("T")[0],
    location: "Main Market & Station Sq.",
    remarks: "Standard patrol duty.",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (dutyToEdit) {
      updateDuty(dutyToEdit.id, formData);
    } else {
      assignDuty(formData);
    }
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered backdrop="static">
      <Modal.Header closeButton className="bg-police-navy text-white">
        <Modal.Title className="fw-bold d-flex align-items-center gap-2 fs-5">
          <FaCalendarPlus /> {dutyToEdit ? "Edit Duty Roster Assignment" : "Assign Official Police Duty"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="p-4">
          <Row className="g-3">
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Select Police Officer *</Form.Label>
                <Form.Select name="officerId" value={formData.officerId} onChange={handleChange} required>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.rank} - {emp.buckleNumber})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Shift Assignment *</Form.Label>
                <Form.Select name="shift" value={formData.shift} onChange={handleChange}>
                  <option value="Morning Shift">Morning Shift (08:00 AM - 04:00 PM)</option>
                  <option value="Evening Shift">Evening Shift (04:00 PM - 12:00 AM)</option>
                  <option value="Night Shift">Night Shift (12:00 AM - 08:00 AM)</option>
                  <option value="Beat Patrol Shift">Beat Patrol Shift (06:00 AM - 02:00 PM)</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Duty Designation / Role *</Form.Label>
                <Form.Select name="dutyType" value={formData.dutyType} onChange={handleChange}>
                  <option value="Beat Duty">Beat Duty</option>
                  <option value="CCTNS">CCTNS Incharge</option>
                  <option value="Crime Writer">Crime Writer Desk</option>
                  <option value="Wireless">Wireless & PCR Patrol</option>
                  <option value="Driver">Police Driver</option>
                  <option value="Court Duty">Court Duty & Warrant Execution</option>
                  <option value="Information Officer">Information / PRO Officer</option>
                  <option value="VIP Escort">VIP Escort / Transit</option>
                  <option value="Traffic Control">Traffic Control</option>
                  <option value="Law & Order Incharge">Law & Order Incharge</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Beat Number / Sector *</Form.Label>
                <Form.Control
                  type="text"
                  name="beatNumber"
                  value={formData.beatNumber}
                  onChange={handleChange}
                  placeholder="e.g. Beat 01 - Metro Station"
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Duty Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Patrol Location Details</Form.Label>
                <Form.Control
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. North Highway Gate 2"
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Special Instructions & Remarks</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Specific orders or instructions..."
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
            <FaSave /> {dutyToEdit ? "Update Assignment" : "Assign Duty Roster"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AssignDutyModal;
