import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Badge, Modal } from "react-bootstrap";
import { FaCalendarAlt, FaPlus, FaTrash, FaFlag } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import { motion } from "framer-motion";

const Holidays = () => {
  const { holidays, addHoliday, deleteHoliday } = useData();

  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);

  const [newHoliday, setNewHoliday] = useState({
    holidayName: "",
    holidayDate: new Date().toISOString().split("T")[0],
    description: "",
    nationalHoliday: true,
  });

  const filteredHolidays = holidays.filter((h) => {
    const isNat = h.nationalHoliday === true || (h.type || "").toLowerCase().includes("national");
    if (typeFilter === "National" && !isNat) return false;
    if (typeFilter === "State" && isNat) return false;
    return true;
  });

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newHoliday.holidayName) return;
    addHoliday(newHoliday);
    setShowAddModal(false);
    setNewHoliday({
      holidayName: "",
      holidayDate: new Date().toISOString().split("T")[0],
      description: "",
      nationalHoliday: true,
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Station Holiday & Ceremonial Calendar"
        subtitle="Official gazetted holidays, festival bandobast deployments, and police special observances."
        breadcrumbs={[{ label: "Holiday Calendar" }]}
        actions={
          <Button
            variant="warning"
            className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
            onClick={() => setShowAddModal(true)}
          >
            <FaPlus /> Add Station Holiday
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card className="card-custom mb-4 border-0 shadow-sm">
        <Card.Body className="p-3">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-muted">Category Filter:</span>
              <Form.Select
                size="sm"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{ width: "220px" }}
                className="rounded-3"
              >
                <option value="ALL">All Holidays</option>
                <option value="National">National / Government</option>
                <option value="State">State / Police Observance</option>
              </Form.Select>
            </div>
            <span className="small text-muted">
              Listed Events: <strong className="text-police-navy">{filteredHolidays.length}</strong>
            </span>
          </div>
        </Card.Body>
      </Card>

      {/* Holiday Cards Grid */}
      <Row className="g-4">
        {filteredHolidays.map((holiday) => {
          const hTitle = holiday.holidayName || holiday.title || holiday.name || "Station Holiday";
          const hDate = holiday.holidayDate || holiday.date || "2026-01-01";
          const isNat = holiday.nationalHoliday === true || (holiday.type || "").toLowerCase().includes("national");

          return (
            <Col xs={12} md={6} lg={4} key={holiday.id}>
              <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                <Card className="card-custom border-0 shadow-sm h-100 position-relative overflow-hidden">
                  <div className="bg-police-navy text-white px-3 py-2 d-flex justify-content-between align-items-center">
                    <span className="fw-bold fs-6 d-flex align-items-center gap-2 text-truncate" style={{ maxWidth: "70%" }}>
                      <FaFlag className="text-warning me-1" /> {hTitle}
                    </span>
                    <Badge bg={isNat ? "danger" : "warning"} className={isNat ? "text-white" : "text-dark"}>
                      {isNat ? "National" : "State"}
                    </Badge>
                  </div>
                  <Card.Body className="p-3 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <span className="badge bg-light text-dark border d-flex align-items-center gap-1 px-2 py-1">
                          <FaCalendarAlt className="text-primary" /> {hDate}
                        </span>
                      </div>
                      <p className="small text-muted mb-3 fst-italic">"{holiday.description || "Police Commemoration & Observance"}"</p>
                    </div>

                    <div className="d-flex justify-content-end">
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="rounded-circle p-1"
                        style={{ width: "30px", height: "30px" }}
                        onClick={() => deleteHoliday(holiday.id)}
                        title="Remove Holiday"
                      >
                        <FaTrash style={{ fontSize: "0.75rem" }} />
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          );
        })}
      </Row>

      {/* Add Holiday Modal */}
      {showAddModal && (
        <Modal show={true} onHide={() => setShowAddModal(false)} centered backdrop="static">
          <Modal.Header closeButton className="bg-police-navy text-white">
            <Modal.Title className="fw-bold fs-5">Add New Station Holiday</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleAddSubmit}>
            <Modal.Body className="p-4">
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Holiday Name / Title *</Form.Label>
                <Form.Control
                  type="text"
                  value={newHoliday.holidayName}
                  onChange={(e) => setNewHoliday({ ...newHoliday, holidayName: e.target.value })}
                  placeholder="e.g. Police Raising Day, Republic Day..."
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Holiday Date *</Form.Label>
                <Form.Control
                  type="date"
                  value={newHoliday.holidayDate}
                  onChange={(e) => setNewHoliday({ ...newHoliday, holidayDate: e.target.value })}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Description / Details</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={newHoliday.description}
                  onChange={(e) => setNewHoliday({ ...newHoliday, description: e.target.value })}
                  placeholder="Official bandobast, parade, or state holiday notes..."
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  label="Is National / Gazetted Holiday?"
                  checked={newHoliday.nationalHoliday}
                  onChange={(e) => setNewHoliday({ ...newHoliday, nationalHoliday: e.target.checked })}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowAddModal(false)} className="rounded-pill px-4">
                Cancel
              </Button>
              <Button type="submit" variant="warning" className="rounded-pill px-4 fw-bold text-police-navy">
                Save Station Holiday
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      )}
    </motion.div>
  );
};

export default Holidays;
