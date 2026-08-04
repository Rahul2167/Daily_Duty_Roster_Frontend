import React, { useState, useEffect } from "react";
import { Modal, Form, Button, Row, Col } from "react-bootstrap";
import { useData } from "../../context/DataContext";
import { FaUserPlus, FaSave } from "react-icons/fa";

const EmployeeForm = ({ show, onHide, employee }) => {
  const { addEmployee, updateEmployee } = useData();

  const [formData, setFormData] = useState({
    name: "",
    buckleNumber: "",
    rank: "Constable",
    department: "Law & Order",
    mobileNumber: "",
    mobile: "",
    email: "",
    bloodGroup: "O+",
    joiningDate: new Date().toISOString().split("T")[0],
    emergencyContact: "",
    address: "",
    status: "Active",
  });

  useEffect(() => {
    if (employee) {
      const phone = employee.mobileNumber || employee.mobile || "";
      setFormData({
        ...employee,
        mobileNumber: phone,
        mobile: phone,
      });
    } else {
      setFormData({
        name: "",
        buckleNumber: `BC-${Math.floor(1000 + Math.random() * 9000)}`,
        rank: "Constable",
        department: "Law & Order",
        mobileNumber: "",
        mobile: "",
        email: "",
        bloodGroup: "O+",
        joiningDate: new Date().toISOString().split("T")[0],
        emergencyContact: "",
        address: "",
        status: "Active",
      });
    }
  }, [employee, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobileNumber" || name === "mobile") {
      setFormData({ ...formData, mobileNumber: value, mobile: value });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const phone = formData.mobileNumber || formData.mobile;
    if (!formData.name || !formData.buckleNumber || !phone) {
      alert("Please fill all required fields (Name, Buckle Number, Mobile Number).");
      return;
    }

    const payload = {
      ...formData,
      mobileNumber: phone,
      mobile: phone,
      designation: formData.rank || formData.department,
    };

    if (employee) {
      updateEmployee(employee.id, payload);
    } else {
      addEmployee(payload);
    }
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered backdrop="static">
      <Modal.Header closeButton className="bg-police-navy text-white">
        <Modal.Title className="fw-bold d-flex align-items-center gap-2 fs-5">
          <FaUserPlus /> {employee ? "Edit Officer Details" : "Register New Police Officer"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="p-4">
          <Row className="g-3">
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Officer Full Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Deshmukh"
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Buckle Number *</Form.Label>
                <Form.Control
                  type="text"
                  name="buckleNumber"
                  value={formData.buckleNumber}
                  onChange={handleChange}
                  placeholder="e.g. BC-4092"
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Rank / Designation *</Form.Label>
                <Form.Select name="rank" value={formData.rank} onChange={handleChange}>
                  <option value="IPS (Senior Inspector)">IPS (Senior Inspector / SHO)</option>
                  <option value="Inspector">Inspector</option>
                  <option value="Assistant Police Inspector (API)">Assistant Police Inspector (API)</option>
                  <option value="Police Sub-Inspector (PSI)">Police Sub-Inspector (PSI)</option>
                  <option value="Head Constable">Head Constable</option>
                  <option value="Constable">Constable</option>
                  <option value="Police Driver">Police Driver</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Department / Wing *</Form.Label>
                <Form.Select name="department" value={formData.department} onChange={handleChange}>
                  <option value="Administration">Administration</option>
                  <option value="Law & Order">Law & Order</option>
                  <option value="Crime Branch">Crime Branch</option>
                  <option value="Cyber Cell">Cyber Cell</option>
                  <option value="Traffic">Traffic</option>
                  <option value="Beat Operations">Beat Operations</option>
                  <option value="CCTNS & Records">CCTNS & Records</option>
                  <option value="Transport">Transport</option>
                  <option value="Court Duty & Summons">Court Duty & Summons</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Mobile Number *</Form.Label>
                <Form.Control
                  type="text"
                  name="mobileNumber"
                  value={formData.mobileNumber || formData.mobile || ""}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Official Email ID</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="officer@police.gov.in"
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={4}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Blood Group</Form.Label>
                <Form.Select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange}>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={4}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Service Joining Date</Form.Label>
                <Form.Control
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={4}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Duty Status</Form.Label>
                <Form.Select name="status" value={formData.status} onChange={handleChange}>
                  <option value="Active">Active Duty</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Suspended">Suspended</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Emergency Contact Person</Form.Label>
                <Form.Control
                  type="text"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  placeholder="Name & Contact (+91 ...)"
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Residential Address</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Police Quarters Address..."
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
            <FaSave /> {employee ? "Update Officer Details" : "Save Police Officer"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EmployeeForm;
