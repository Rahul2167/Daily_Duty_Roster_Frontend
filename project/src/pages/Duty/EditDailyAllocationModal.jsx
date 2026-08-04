import React, { useState, useEffect } from "react";
import { Modal, Form, Button, Row, Col, Badge, Card, Tab, Nav } from "react-bootstrap";
import { useData } from "../../context/DataContext";
import { apiService } from "../../services/api";
import { FaShieldAlt, FaSave, FaPlus, FaTimes, FaUserCheck, FaUserFriends, FaMoon, FaLaptopCode, FaUserEdit, FaBriefcase, FaTrash } from "react-icons/fa";

const EditDailyAllocationModal = ({ show, onHide }) => {
  const { employees, dailyAllocation, updateDailyAllocation } = useData();

  const empList = Array.isArray(employees) ? employees : [];

  const officersList = empList.filter(
    (e) => e && (e.role === "OFFICER" || (e.rank && (e.rank.includes("Inspector") || e.rank.includes("API") || e.rank.includes("PSI") || e.rank.includes("PI"))))
  );

  const constablesList = empList.filter(
    (e) => e && (e.role === "CONSTABLE" || (e.rank && (e.rank.includes("Constable") || e.rank.includes("HC"))))
  );

  const allStaff = empList;

  const defaultFormData = {
    stationName: "Cyber Police Station, Nashik City",
    date: new Date().toISOString().split("T")[0],
    operationalHeader: {
      dailyDutyOfficer: "API Pratik Patil",
      dailyDutyAssistants: ["PSI Sunita Deshmukh"],
      stationIncharge: "PI Sushila Kolhe",
      stationHelpers: ["HC Manish Dhanwat", "Constable Suresh Jadhav"],
      cctnsCrimeEntryStaff: ["WPC Ananya Kulkarni"],
      nightDutyStaff: ["Constable Karan Singh"],
    },
    officerAssignments: [],
    specializedDesks: [],
  };

  // Form State
  const [formData, setFormData] = useState(dailyAllocation || defaultFormData);

  // Single Select States
  const [leadOfficerId, setLeadOfficerId] = useState("");
  const [thanaAmaldaarId, setThanaAmaldaarId] = useState("");

  // Dynamic Multi-Select Arrays (Section 1)
  const [assistingOfficers, setAssistingOfficers] = useState([]);
  const [stationHelpers, setStationHelpers] = useState([]);
  const [cctnsStaff, setCctnsStaff] = useState([]);
  const [nightStaff, setNightStaff] = useState([]);

  // Dynamic Arrays (Section 2)
  const [officerAssignments, setOfficerAssignments] = useState([]);
  const [specializedDesks, setSpecializedDesks] = useState([]);

  // Pending Pickers
  const [selectedAssistId, setSelectedAssistId] = useState("");
  const [selectedHelperId, setSelectedHelperId] = useState("");
  const [selectedCctnsId, setSelectedCctnsId] = useState("");
  const [selectedNightId, setSelectedNightId] = useState("");

  // Pending Pickers for Section 2
  const [selectedNewOfficerId, setSelectedNewOfficerId] = useState("");
  const [selectedWriterId, setSelectedWriterId] = useState({});
  const [selectedDeskStaffId, setSelectedDeskStaffId] = useState({});
  const [newCustomDeskName, setNewCustomDeskName] = useState("");

  const handleAddCustomDeskRole = () => {
    if (!newCustomDeskName.trim()) return;
    setSpecializedDesks([
      ...specializedDesks,
      { deskName: newCustomDeskName.trim(), assignedStaff: "" },
    ]);
    setNewCustomDeskName("");
  };

  const handleRemoveDeskRole = (deskIndex) => {
    setSpecializedDesks(specializedDesks.filter((_, idx) => idx !== deskIndex));
  };

  // Section 2 Handlers: Officer Rows
  const handleAddOfficerToMatrix = () => {
    if (!selectedNewOfficerId) return;
    const emp = employees.find(
      (e) => String(e.id) === String(selectedNewOfficerId) || String(e.employeeId) === String(selectedNewOfficerId)
    );
    if (!emp) return;
    const shortRank = emp.rank ? emp.rank.split(" ")[0] : "Officer";
    const officerName = `${shortRank} ${emp.name} (${emp.buckleNumber || "BC-000"})`;

    const newEntry = {
      id: `OA-${Date.now()}`,
      policeOfficer: officerName,
      assignedAmaldaars: [],
    };

    setOfficerAssignments([...officerAssignments, newEntry]);
    setSelectedNewOfficerId("");
  };

  const handleRemoveOfficerFromMatrix = (offId) => {
    setOfficerAssignments(officerAssignments.filter((off) => off.id !== offId));
  };

  // Section 2 Handlers: Officer-Writer Assignments
  const handleAddWriterToOfficer = (offId) => {
    const empId = selectedWriterId[offId];
    if (!empId) return;
    const formatted = formatEmpString(empId);
    if (!formatted) return;

    setOfficerAssignments(
      officerAssignments.map((off) => {
        if (off.id === offId) {
          if (!off.assignedAmaldaars.includes(formatted)) {
            return { ...off, assignedAmaldaars: [...off.assignedAmaldaars, formatted] };
          }
        }
        return off;
      })
    );
    setSelectedWriterId({ ...selectedWriterId, [offId]: "" });
  };

  const handleRemoveWriterFromOfficer = (offId, index) => {
    setOfficerAssignments(
      officerAssignments.map((off) => {
        if (off.id === offId) {
          return {
            ...off,
            assignedAmaldaars: off.assignedAmaldaars.filter((_, i) => i !== index),
          };
        }
        return off;
      })
    );
  };

  useEffect(() => {
    const current = dailyAllocation || defaultFormData;
    setFormData(current);

    const header = current.operationalHeader || defaultFormData.operationalHeader;

    const leadMatch = officersList.find((e) => e?.name && header.dailyDutyOfficer && header.dailyDutyOfficer.includes(e.name));
    setLeadOfficerId(leadMatch ? leadMatch.id : officersList[0]?.id || "");

    const amaldaarMatch = empList.find((e) => e?.name && header.stationIncharge && header.stationIncharge.includes(e.name));
    setThanaAmaldaarId(amaldaarMatch ? amaldaarMatch.id : constablesList[0]?.id || "");

    setAssistingOfficers(header.dailyDutyAssistants || []);
    setStationHelpers(header.stationHelpers || []);
    setCctnsStaff(header.cctnsCrimeEntryStaff || []);
    setNightStaff(header.nightDutyStaff || []);

    setOfficerAssignments(current.officerAssignments || []);
    setSpecializedDesks(current.specializedDesks || []);
  }, [dailyAllocation, show]);

  const formatEmpString = (empId) => {
    if (!empId) return "";
    const emp = employees.find(
      (e) => String(e.id) === String(empId) || e.employeeId === empId || String(e.employeeId) === String(empId)
    );
    if (!emp) return "";
    const shortRank = emp.rank ? emp.rank.split(" ")[0] : "PC";
    return `${shortRank} ${emp.name} (${emp.buckleNumber || "BC-000"})`;
  };

  // Handlers Section 1
  const handleAddAssistingOfficer = () => {
    if (!selectedAssistId) return;
    const formatted = formatEmpString(selectedAssistId);
    if (formatted && !assistingOfficers.includes(formatted)) {
      setAssistingOfficers([...assistingOfficers, formatted]);
      setSelectedAssistId("");
    }
  };

  const handleRemoveAssistingOfficer = (index) => {
    setAssistingOfficers(assistingOfficers.filter((_, i) => i !== index));
  };

  const handleAddStationHelper = () => {
    if (!selectedHelperId) return;
    const formatted = formatEmpString(selectedHelperId);
    if (formatted && !stationHelpers.includes(formatted)) {
      setStationHelpers([...stationHelpers, formatted]);
      setSelectedHelperId("");
    }
  };

  const handleRemoveStationHelper = (index) => {
    setStationHelpers(stationHelpers.filter((_, i) => i !== index));
  };

  const handleAddCctnsStaff = () => {
    if (!selectedCctnsId) return;
    const formatted = formatEmpString(selectedCctnsId);
    if (formatted && !cctnsStaff.includes(formatted)) {
      setCctnsStaff([...cctnsStaff, formatted]);
      setSelectedCctnsId("");
    }
  };

  const handleRemoveCctnsStaff = (index) => {
    setCctnsStaff(cctnsStaff.filter((_, i) => i !== index));
  };

  const handleAddNightStaff = () => {
    if (!selectedNightId) return;
    const formatted = formatEmpString(selectedNightId);
    if (formatted && !nightStaff.includes(formatted)) {
      setNightStaff([...nightStaff, formatted]);
      setSelectedNightId("");
    }
  };

  const handleRemoveNightStaff = (index) => {
    setNightStaff(nightStaff.filter((_, i) => i !== index));
  };

  // Section 2 Handlers: Specialized Desk Assignments
  const handleAddStaffToDesk = (deskIndex) => {
    const empId = selectedDeskStaffId[deskIndex];
    if (!empId) return;
    const formatted = formatEmpString(empId);

    setSpecializedDesks(
      specializedDesks.map((desk, idx) => {
        if (idx === deskIndex) {
          const currentStaff = desk.assignedStaff ? desk.assignedStaff.split(", ").filter(Boolean) : [];
          if (!currentStaff.includes(formatted)) {
            const updatedList = [...currentStaff, formatted].join(", ");
            return { ...desk, assignedStaff: updatedList };
          }
        }
        return desk;
      })
    );
  };

  const handleRemoveStaffFromDesk = (deskIndex, staffToRemove) => {
    setSpecializedDesks(
      specializedDesks.map((desk, idx) => {
        if (idx === deskIndex) {
          const currentStaff = desk.assignedStaff ? desk.assignedStaff.split(", ").filter(Boolean) : [];
          const updatedList = currentStaff.filter((s) => s !== staffToRemove).join(", ");
          return { ...desk, assignedStaff: updatedList };
        }
        return desk;
      })
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const leadOff = employees.find(
      (e) => String(e.id) === String(leadOfficerId) || String(e.employeeId) === String(leadOfficerId)
    );
    const amaldaar = employees.find(
      (e) => String(e.id) === String(thanaAmaldaarId) || String(e.employeeId) === String(thanaAmaldaarId)
    );

    const updatedSheet = {
      ...formData,
      operationalHeader: {
        dailyDutyOfficer: leadOff ? `${leadOff.rank.split(" ")[0]} ${leadOff.name}` : formData?.operationalHeader?.dailyDutyOfficer || "API Pratik Patil",
        dailyDutyAssistants: assistingOfficers.length > 0 ? assistingOfficers : ["PSI Assisting Officer"],
        stationIncharge: amaldaar ? `${amaldaar.rank.split(" ")[0]} ${amaldaar.name} (${amaldaar.buckleNumber || "BC-2167"})` : formData?.operationalHeader?.stationIncharge || "PI Sushila Kolhe",
        stationHelpers: stationHelpers.length > 0 ? stationHelpers : ["PC Helper"],
        cctnsCrimeEntryStaff: cctnsStaff.length > 0 ? cctnsStaff : ["WPC CCTNS Staff"],
        nightDutyStaff: nightStaff.length > 0 ? nightStaff : ["PC Night Patrol"],
      },
      officerAssignments: officerAssignments,
      specializedDesks: specializedDesks,
    };

    await updateDailyAllocation(updatedSheet);
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered backdrop="static">
      <Modal.Header closeButton className="bg-police-navy text-white">
        <Modal.Title className="fw-bold d-flex align-items-center gap-2 fs-5">
          <FaShieldAlt className="text-warning" /> Assign Police Station Daily Allocation Roster (Dainik Batwada)
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSave}>
        <Modal.Body className="p-4">
          <Tab.Container defaultActiveKey="section1">
            <Nav variant="tabs" className="mb-4 fw-bold">
              <Nav.Item>
                <Nav.Link eventKey="section1" className="text-police-navy">
                  1. Station Incharge & Operational Command
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="section2" className="text-police-navy">
                  2. Officer Writers & Specialized Desks
                </Nav.Link>
              </Nav.Item>
            </Nav>

            <Tab.Content>
              {/* TAB 1: SECTION 1 ASSIGNMENTS */}
              <Tab.Pane eventKey="section1">
                {/* Daily Duty Officer & Assisting Officers */}
                <Card className="border shadow-sm mb-4">
                  <Card.Header className="bg-light fw-bold text-police-navy d-flex align-items-center gap-2">
                    <FaUserCheck className="text-primary" /> Daily Duty Officer (Dainik Adhikari) & Assisting Officers
                  </Card.Header>
                  <Card.Body className="p-3">
                    <Row className="g-3">
                      <Col xs={12} md={5}>
                        <Form.Group className="mb-3">
                          <Form.Label className="small fw-bold text-police-navy">
                            Lead Daily Duty Officer (Dainik Adhikari) *
                          </Form.Label>
                          <Form.Select
                            value={leadOfficerId}
                            onChange={(e) => setLeadOfficerId(e.target.value)}
                            className="fw-bold rounded-3"
                            required
                          >
                            {officersList.map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.rank} - {emp.name} ({emp.buckleNumber})
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>

                        <Form.Group>
                          <Form.Label className="small fw-bold text-muted">
                            Select & Add Assisting Officers (Carrying with Him)
                          </Form.Label>
                          <div className="d-flex gap-2">
                            <Form.Select
                              value={selectedAssistId}
                              onChange={(e) => setSelectedAssistId(e.target.value)}
                              className="rounded-3"
                            >
                              <option value="">-- Choose Officer --</option>
                              {officersList.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                  {emp.rank} - {emp.name}
                                </option>
                              ))}
                            </Form.Select>
                            <Button
                              variant="primary"
                              size="sm"
                              className="fw-bold px-3 text-nowrap rounded-3 d-flex align-items-center gap-1"
                              onClick={handleAddAssistingOfficer}
                              disabled={!selectedAssistId}
                            >
                              <FaPlus /> Add
                            </Button>
                          </div>
                        </Form.Group>
                      </Col>

                      <Col xs={12} md={7}>
                        <Form.Label className="small fw-bold text-muted d-block">
                          Assisting Officers Assigned ({assistingOfficers.length}):
                        </Form.Label>
                        <div className="p-3 bg-light rounded-3 border min-vh-25 d-flex flex-wrap gap-2 align-items-start">
                          {assistingOfficers.length === 0 ? (
                            <span className="text-muted small fst-italic">No assisting officers added yet.</span>
                          ) : (
                            assistingOfficers.map((officer, idx) => (
                              <Badge
                                key={idx}
                                bg="primary"
                                className="bg-police-navy p-2 px-3 fs-6 fw-semibold d-flex align-items-center gap-2 rounded-pill shadow-sm"
                              >
                                {officer}
                                <FaTimes
                                  className="cursor-pointer text-warning ms-1"
                                  onClick={() => handleRemoveAssistingOfficer(idx)}
                                />
                              </Badge>
                            ))
                          )}
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>

                {/* Station Incharge & Helpers */}
                <Card className="border shadow-sm mb-4">
                  <Card.Header className="bg-light fw-bold text-police-navy d-flex align-items-center gap-2">
                    <FaUserFriends className="text-success" /> Station House Incharge (Thana Amaldaar) & Helpers
                  </Card.Header>
                  <Card.Body className="p-3">
                    <Row className="g-3">
                      <Col xs={12} md={5}>
                        <Form.Group className="mb-3">
                          <Form.Label className="small fw-bold text-police-navy">
                            Station House Incharge (Thana Amaldaar) *
                          </Form.Label>
                          <Form.Select
                            value={thanaAmaldaarId}
                            onChange={(e) => setThanaAmaldaarId(e.target.value)}
                            className="fw-bold rounded-3"
                            required
                          >
                            {employees.map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.rank} - {emp.name} ({emp.buckleNumber})
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>

                        <Form.Group>
                          <Form.Label className="small fw-bold text-muted">
                            Select & Add Station Helpers (Assistants)
                          </Form.Label>
                          <div className="d-flex gap-2">
                            <Form.Select
                              value={selectedHelperId}
                              onChange={(e) => setSelectedHelperId(e.target.value)}
                              className="rounded-3"
                            >
                              <option value="">-- Choose Constable / Helper --</option>
                              {constablesList.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                  {emp.rank} - {emp.name} ({emp.buckleNumber})
                                </option>
                              ))}
                            </Form.Select>
                            <Button
                              variant="success"
                              size="sm"
                              className="fw-bold px-3 text-nowrap rounded-3 d-flex align-items-center gap-1"
                              onClick={handleAddStationHelper}
                              disabled={!selectedHelperId}
                            >
                              <FaPlus /> Add
                            </Button>
                          </div>
                        </Form.Group>
                      </Col>

                      <Col xs={12} md={7}>
                        <Form.Label className="small fw-bold text-muted d-block">
                          Station Helpers Assigned ({stationHelpers.length}):
                        </Form.Label>
                        <div className="p-3 bg-light rounded-3 border min-vh-25 d-flex flex-wrap gap-2 align-items-start">
                          {stationHelpers.length === 0 ? (
                            <span className="text-muted small fst-italic">No helpers added yet.</span>
                          ) : (
                            stationHelpers.map((helper, idx) => (
                              <Badge
                                key={idx}
                                bg="success"
                                className="p-2 px-3 fs-6 fw-semibold d-flex align-items-center gap-2 rounded-pill shadow-sm"
                              >
                                {helper}
                                <FaTimes
                                  className="cursor-pointer text-white ms-1"
                                  onClick={() => handleRemoveStationHelper(idx)}
                                />
                              </Badge>
                            ))
                          )}
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>

                {/* CCTNS & Night Duty Patrol */}
                <Row className="g-3">
                  <Col xs={12} md={6}>
                    <Card className="border shadow-sm h-100">
                      <Card.Header className="bg-light fw-bold text-police-navy d-flex align-items-center gap-2">
                        <FaLaptopCode className="text-info" /> CCTNS & Crime Desk Personnel
                      </Card.Header>
                      <Card.Body className="p-3">
                        <div className="d-flex gap-2 mb-3">
                          <Form.Select
                            value={selectedCctnsId}
                            onChange={(e) => setSelectedCctnsId(e.target.value)}
                            className="rounded-3"
                          >
                            <option value="">-- Choose Personnel --</option>
                            {allStaff.map((s) => (
                              <option key={s.id} value={s.id}>{s.name} ({s.buckleNumber})</option>
                            ))}
                          </Form.Select>
                          <Button
                            variant="info"
                            size="sm"
                            className="fw-bold px-3 text-white rounded-3"
                            onClick={handleAddCctnsStaff}
                            disabled={!selectedCctnsId}
                          >
                            <FaPlus /> Add
                          </Button>
                        </div>
                        <div className="p-2 bg-light rounded-3 border d-flex flex-wrap gap-2">
                          {cctnsStaff.map((staff, idx) => (
                            <Badge key={idx} bg="info" className="text-dark p-2 px-3 fw-semibold rounded-pill">
                              {staff} <FaTimes className="cursor-pointer ms-1" onClick={() => handleRemoveCctnsStaff(idx)} />
                            </Badge>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} md={6}>
                    <Card className="border shadow-sm h-100">
                      <Card.Header className="bg-light fw-bold text-police-navy d-flex align-items-center gap-2">
                        <FaMoon className="text-warning" /> Night Duty Patrol Staff
                      </Card.Header>
                      <Card.Body className="p-3">
                        <div className="d-flex gap-2 mb-3">
                          <Form.Select
                            value={selectedNightId}
                            onChange={(e) => setSelectedNightId(e.target.value)}
                            className="rounded-3"
                          >
                            <option value="">-- Choose Patrol Staff --</option>
                            {constablesList.map((c) => (
                              <option key={c.id} value={c.id}>{c.name} ({c.buckleNumber})</option>
                            ))}
                          </Form.Select>
                          <Button
                            variant="warning"
                            size="sm"
                            className="fw-bold px-3 text-police-navy rounded-3"
                            onClick={handleAddNightStaff}
                            disabled={!selectedNightId}
                          >
                            <FaPlus /> Add
                          </Button>
                        </div>
                        <div className="p-2 bg-light rounded-3 border d-flex flex-wrap gap-2">
                          {nightStaff.map((staff, idx) => (
                            <Badge key={idx} bg="dark" className="p-2 px-3 fw-semibold rounded-pill">
                              {staff} <FaTimes className="cursor-pointer text-warning ms-1" onClick={() => handleRemoveNightStaff(idx)} />
                            </Badge>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Tab.Pane>

              {/* TAB 2: SECTION 2 ASSIGNMENTS */}
              <Tab.Pane eventKey="section2">
                {/* Officer-Writer Assignments */}
                <Card className="border shadow-sm mb-4">
                  <Card.Header className="bg-light fw-bold text-police-navy d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <FaUserEdit className="text-primary" /> Police Officer & Assigned Writer Amaldaars Matrix
                    </div>
                  </Card.Header>
                  <Card.Body className="p-3">
                    {/* Add New Police Officer Row Controls */}
                    <div className="p-3 bg-light rounded-3 border mb-4">
                      <Form.Label className="small fw-bold text-police-navy">
                        Select & Add Police Officer (Senior IO) to Matrix
                      </Form.Label>
                      <div className="d-flex gap-2">
                        <Form.Select
                          value={selectedNewOfficerId}
                          onChange={(e) => setSelectedNewOfficerId(e.target.value)}
                          className="rounded-3"
                        >
                          <option value="">-- Choose Police Officer --</option>
                          {employees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.rank} - {emp.name} ({emp.buckleNumber || "BC-000"})
                            </option>
                          ))}
                        </Form.Select>
                        <Button
                          variant="primary"
                          size="sm"
                          className="fw-bold px-3 text-nowrap rounded-3 d-flex align-items-center gap-1"
                          onClick={handleAddOfficerToMatrix}
                          disabled={!selectedNewOfficerId}
                        >
                          <FaPlus /> Add Officer
                        </Button>
                      </div>
                    </div>

                    <Row className="g-3">
                      {officerAssignments.length === 0 ? (
                        <Col xs={12}>
                          <div className="text-center p-3 text-muted fst-italic bg-light rounded-3">
                            No police officers added yet. Select an officer above and click "+ Add Officer".
                          </div>
                        </Col>
                      ) : (
                        officerAssignments.map((off) => (
                          <Col xs={12} md={6} key={off.id}>
                            <div className="p-3 border rounded-3 bg-white shadow-sm">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <h6 className="fw-bold text-police-navy mb-0">{off.policeOfficer}</h6>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  className="p-1 px-2 border-0 rounded-circle"
                                  onClick={() => handleRemoveOfficerFromMatrix(off.id)}
                                  title="Remove Officer Row"
                                >
                                  <FaTrash />
                                </Button>
                              </div>

                              <Form.Group className="mb-2">
                                <Form.Label className="small fw-bold text-muted">Add Writer Amaldaar (Assistant)</Form.Label>
                                <div className="d-flex gap-2">
                                  <Form.Select
                                    value={selectedWriterId[off.id] || ""}
                                    onChange={(e) => setSelectedWriterId({ ...selectedWriterId, [off.id]: e.target.value })}
                                    className="rounded-3"
                                  >
                                    <option value="">-- Choose Personnel --</option>
                                    {employees.map((c) => (
                                      <option key={c.id} value={c.id}>{c.rank} {c.name} ({c.buckleNumber})</option>
                                    ))}
                                  </Form.Select>
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    className="fw-bold px-3 text-nowrap rounded-3"
                                    onClick={() => handleAddWriterToOfficer(off.id)}
                                  >
                                    <FaPlus /> Add
                                  </Button>
                                </div>
                              </Form.Group>

                              <div className="d-flex flex-wrap gap-2 mt-2">
                                {off.assignedAmaldaars.map((writer, wIdx) => (
                                  <Badge key={wIdx} bg="secondary" className="p-2 px-3 fw-semibold rounded-pill">
                                    {writer}
                                    <FaTimes className="cursor-pointer text-warning ms-1" onClick={() => handleRemoveWriterFromOfficer(off.id, wIdx)} />
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </Col>
                        ))
                      )}
                    </Row>
                  </Card.Body>
                </Card>

                {/* Specialized Station Desks */}
                <Card className="border shadow-sm mb-4">
                  <Card.Header className="bg-light fw-bold text-police-navy d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <FaBriefcase className="text-warning" /> Specialized Station Desk Assignments
                    </div>
                  </Card.Header>
                  <Card.Body className="p-3">
                    {/* Add Custom Desk Role Controls */}
                    <div className="p-3 bg-light rounded-3 border mb-4">
                      <Form.Label className="small fw-bold text-police-navy">
                        Create & Add Custom Specialized Station Desk Role
                      </Form.Label>
                      <div className="d-flex gap-2">
                        <Form.Control
                          type="text"
                          placeholder="e.g. Passport & Licensing Desk, Armoury Incharge..."
                          value={newCustomDeskName}
                          onChange={(e) => setNewCustomDeskName(e.target.value)}
                          className="rounded-3"
                        />
                        <Button
                          variant="warning"
                          size="sm"
                          className="fw-bold px-3 text-police-navy text-nowrap rounded-3 d-flex align-items-center gap-1"
                          onClick={handleAddCustomDeskRole}
                          disabled={!newCustomDeskName.trim()}
                        >
                          <FaPlus /> Add Desk Role
                        </Button>
                      </div>
                    </div>

                    <Row className="g-3">
                      {specializedDesks.map((desk, dIdx) => {
                        const currentStaffList = desk.assignedStaff ? desk.assignedStaff.split(", ").filter(Boolean) : [];
                        return (
                          <Col xs={12} md={6} key={dIdx}>
                            <div className="p-3 border rounded-3 bg-white shadow-sm h-100">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <h6 className="fw-bold text-dark mb-0">{desk.deskName}</h6>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  className="p-1 px-2 border-0 rounded-circle"
                                  onClick={() => handleRemoveDeskRole(dIdx)}
                                  title="Remove Desk Role"
                                >
                                  <FaTrash />
                                </Button>
                              </div>

                              <div className="d-flex gap-2 mb-2">
                                <Form.Select
                                  value={selectedDeskStaffId[dIdx] || ""}
                                  onChange={(e) => setSelectedDeskStaffId({ ...selectedDeskStaffId, [dIdx]: e.target.value })}
                                  className="rounded-3"
                                >
                                  <option value="">-- Choose Personnel --</option>
                                  {allStaff.map((s) => (
                                    <option key={s.id} value={s.id}>{s.name} ({s.buckleNumber})</option>
                                  ))}
                                </Form.Select>
                                <Button
                                  variant="warning"
                                  size="sm"
                                  className="fw-bold px-3 text-police-navy text-nowrap rounded-3"
                                  onClick={() => handleAddStaffToDesk(dIdx)}
                                >
                                  <FaPlus /> Add
                                </Button>
                              </div>

                              <div className="d-flex flex-wrap gap-2">
                                {currentStaffList.map((st, sIdx) => (
                                  <Badge key={sIdx} bg="warning" className="text-police-navy p-2 px-3 fw-semibold rounded-pill">
                                    {st}
                                    <FaTimes className="cursor-pointer ms-1" onClick={() => handleRemoveStaffFromDesk(dIdx, st)} />
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </Col>
                        );
                      })}
                    </Row>
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>

          {/* Roster Header Metadata */}
          <Row className="g-3 mt-2">
            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Police Station Name</Form.Label>
                <Form.Control
                  type="text"
                  value={formData?.stationName || ""}
                  onChange={(e) => setFormData({ ...(formData || defaultFormData), stationName: e.target.value })}
                />
              </Form.Group>
            </Col>

            <Col xs={12} sm={6}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted">Allocation Date</Form.Label>
                <Form.Control
                  type="date"
                  value={formData?.date || ""}
                  onChange={(e) => setFormData({ ...(formData || defaultFormData), date: e.target.value })}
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
            <FaSave /> Save & Populate Allocation Sheet
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditDailyAllocationModal;
