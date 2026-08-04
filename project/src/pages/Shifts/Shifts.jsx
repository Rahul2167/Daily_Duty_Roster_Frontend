import React, { useState } from "react";
import { Row, Col, Card, Button, Modal, Form, Badge } from "react-bootstrap";
import { FaClock, FaEdit, FaUsers, FaPlus, FaTrash } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import { motion } from "framer-motion";

const Shifts = () => {
  const { shifts, addShift, updateShift, deleteShift } = useData();

  const [editingShift, setEditingShift] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    shiftName: "",
    startTime: "08:00 AM",
    endTime: "04:00 PM",
    description: "",
    active: true,
  });

  const handleEditClick = (shift) => {
    setEditingShift(shift);
    setFormData({
      shiftName: shift.shiftName || shift.name || "",
      startTime: shift.startTime || "08:00 AM",
      endTime: shift.endTime || "04:00 PM",
      description: shift.description || "",
      active: shift.active !== false,
    });
    setIsCreating(false);
  };

  const handleCreateClick = () => {
    setEditingShift({ id: null });
    setFormData({
      shiftName: "",
      startTime: "08:00 AM",
      endTime: "04:00 PM",
      description: "",
      active: true,
    });
    setIsCreating(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isCreating) {
      await addShift(formData);
    } else if (editingShift && editingShift.id) {
      await updateShift(editingShift.id, formData);
    }
    setEditingShift(null);
    setIsCreating(false);
  };

  const handleDelete = async (shiftId) => {
    if (window.confirm("Are you sure you want to delete this shift schedule?")) {
      await deleteShift(shiftId);
      if (editingShift && editingShift.id === shiftId) {
        setEditingShift(null);
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Shift Management & Headcount Allocation"
        subtitle="Configure 24x7 police operational shift timings, minimum manpower limits, and desk rosters."
        breadcrumbs={[{ label: "Shift Management" }]}
        actions={
          <Button
            variant="warning"
            className="rounded-pill fw-bold text-police-navy d-flex align-items-center gap-2 shadow-sm"
            onClick={handleCreateClick}
          >
            <FaPlus /> Add New Shift
          </Button>
        }
      />

      <Row className="g-4 mb-4">
        {shifts.map((shift) => {
          const shiftTitle = shift.shiftName || shift.name || `Shift #${shift.id}`;
          return (
            <Col xs={12} md={6} xl={3} key={shift.id}>
              <Card className="card-custom border-0 shadow-sm h-100 position-relative overflow-hidden">
                <div className="p-3 bg-police-navy text-white d-flex justify-content-between align-items-center">
                  <span className="fw-bold d-flex align-items-center gap-2">
                    <FaClock className="text-warning" /> {shift.shiftName ? shift.shiftName.split(" ")[0] : "SHIFT"}
                  </span>
                  <Badge bg={shift.active !== false ? "success" : "secondary"}>
                    {shift.active !== false ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <Card.Body className="p-4 d-flex flex-column justify-content-between">
                  <div>
                    <h5 className="fw-bold text-police-navy mb-2">{shiftTitle}</h5>

                    <div className="p-3 mb-3 rounded-3 bg-body-tertiary border text-center">
                      <div className="fw-extrabold fs-5 text-police-navy mb-1">
                        {shift.startTime} – {shift.endTime}
                      </div>
                      <small className="text-muted fw-semibold">
                        Duty Period: {shift.startTime && shift.endTime ? `${shift.startTime} to ${shift.endTime}` : "Standard Shift"}
                      </small>
                    </div>

                    <p className="small text-muted mb-3 fst-italic">"{shift.description || "Police Operational Duty Shift"}"</p>
                  </div>

                  <div className="d-flex gap-2 mt-2">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="w-100 rounded-pill fw-semibold d-flex align-items-center justify-content-center gap-1"
                      onClick={() => handleEditClick(shift)}
                    >
                      <FaEdit /> Edit
                    </Button>

                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="rounded-pill fw-semibold d-flex align-items-center justify-content-center gap-1 px-3"
                      onClick={() => handleDelete(shift.id)}
                      title="Delete Shift"
                    >
                      <FaTrash /> Delete
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Edit / Add Shift Modal */}
      {editingShift && (
        <Modal show={true} onHide={() => setEditingShift(null)} centered backdrop="static">
          <Modal.Header closeButton className="bg-police-navy text-white">
            <Modal.Title className="fw-bold fs-5">
              {isCreating ? "Add New Shift Schedule" : `Edit Shift Timings - ${formData.shiftName}`}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSave}>
            <Modal.Body className="p-4">
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Shift Title / Name *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.shiftName}
                  onChange={(e) => setFormData({ ...formData, shiftName: e.target.value })}
                  placeholder="e.g. Morning Shift, Night Patrol, Special Duty"
                  required
                />
              </Form.Group>

              <Row className="g-3 mb-3">
                <Col xs={6}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Start Time *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      placeholder="08:00 AM"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={6}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">End Time *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      placeholder="04:00 PM"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Shift Scope & Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Operational scope, desk duties, or patrol area..."
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer className="d-flex justify-content-between">
              {!isCreating && editingShift.id && (
                <Button
                  variant="danger"
                  className="rounded-pill px-3 fw-bold d-flex align-items-center gap-1"
                  onClick={() => handleDelete(editingShift.id)}
                >
                  <FaTrash /> Delete Shift
                </Button>
              )}
              <div className="ms-auto d-flex gap-2">
                <Button variant="secondary" onClick={() => setEditingShift(null)} className="rounded-pill px-4">
                  Cancel
                </Button>
                <Button type="submit" variant="warning" className="rounded-pill px-4 fw-bold text-police-navy">
                  Save Shift Parameters
                </Button>
              </div>
            </Modal.Footer>
          </Form>
        </Modal>
      )}
    </motion.div>
  );
};

export default Shifts;
