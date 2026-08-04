import React, { useState, useEffect } from "react";
import { Modal, Form, Button, Row, Col } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { FaUserCheck, FaClock } from "react-icons/fa";

const MarkAttendanceModal = ({ show, onHide }) => {
  const { user } = useAuth();
  const { employees, markAttendance } = useData();

  const formattedRole = (user?.role || "ADMIN").replace(/^ROLE_/, "").toUpperCase();
  const isConstable = formattedRole === "CONSTABLE" || formattedRole === "EMPLOYEE";

  const [formData, setFormData] = useState({
    employeeId: "",
    date: new Date().toISOString().split("T")[0],
    timeIn: "08:00",
    timeOut: "16:00",
    status: "PRESENT",
    remarks: "Marked via Command Station Portal",
  });

  useEffect(() => {
    if (show) {
      const defaultEmpId = isConstable
        ? (user?.employeeId || user?.id || employees[0]?.id || "")
        : (employees[0]?.id || "");
      setFormData((prev) => ({
        ...prev,
        employeeId: defaultEmpId,
      }));
    }
  }, [show, isConstable, user, employees]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalEmpId = isConstable
      ? (user?.employeeId || user?.id || formData.employeeId)
      : formData.employeeId;
    markAttendance({ ...formData, employeeId: finalEmpId });
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="bg-police-navy text-white">
        <Modal.Title className="fw-bold d-flex align-items-center gap-2 fs-5">
          <FaUserCheck /> Mark Officer Daily Attendance
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="p-4">
          <Row className="g-3">
            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Police Officer *</Form.Label>
                {isConstable ? (
                  <Form.Control
                    type="text"
                    value={`${user?.name || "Self"} (${user?.rank || "Constable"} - ${user?.buckleNumber || "BC-000"})`}
                    disabled
                    readOnly
                    className="rounded-3 bg-light text-police-navy fw-bold"
                  />
                ) : (
                  <Form.Select name="employeeId" value={formData.employeeId} onChange={handleChange} required className="rounded-3">
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.rank} - {emp.buckleNumber || "BC-000"})
                      </option>
                    ))}
                  </Form.Select>
                )}
              </Form.Group>
            </Col>

            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Attendance Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="rounded-3"
                />
              </Form.Group>
            </Col>

            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Attendance Status *</Form.Label>
                <Form.Select name="status" value={formData.status} onChange={handleChange} className="rounded-3">
                  <option value="PRESENT">Present</option>
                  <option value="LATE">Late</option>
                  <option value="ABSENT">Absent</option>
                  <option value="HALF_DAY">Half Day</option>
                  <option value="ON_LEAVE">On Leave</option>
                  <option value="WEEKLY_OFF">Weekly Off</option>
                </Form.Select>
              </Form.Group>
            </Col>

            {/* Time In */}
            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted d-flex align-items-center gap-1">
                  <FaClock className="text-primary" /> Time In (Check-In) *
                </Form.Label>
                <Form.Control
                  type="time"
                  name="timeIn"
                  value={formData.timeIn}
                  onChange={handleChange}
                  required
                  className="rounded-3 border-primary shadow-sm"
                />
              </Form.Group>
            </Col>

            {/* Time Out */}
            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted d-flex align-items-center gap-1">
                  <FaClock className="text-warning" /> Time Out (Check-Out)
                </Form.Label>
                <Form.Control
                  type="time"
                  name="timeOut"
                  value={formData.timeOut}
                  onChange={handleChange}
                  className="rounded-3 border-warning shadow-sm"
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Remarks / Entry Log Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Additional remarks..."
                  className="rounded-3"
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button variant="outline-secondary" onClick={onHide} className="rounded-pill px-4">
            Cancel
          </Button>
          <Button type="submit" variant="warning" className="rounded-pill px-4 fw-bold text-police-navy">
            Save Attendance Record
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default MarkAttendanceModal;
