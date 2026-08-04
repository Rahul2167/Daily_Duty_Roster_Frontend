import React from "react";
import { Card, Table, Badge, Row, Col } from "react-bootstrap";
import {
  FaUserShield,
  FaUserTie,
  FaUser,
  FaCheckCircle,
  FaTimesCircle,
  FaLock,
} from "react-icons/fa";
import PageHeader from "../../components/Common/PageHeader";
import { motion } from "framer-motion";

const ROLE_PERMISSIONS = [
  {
    category: "1. Personnel & Employee Directory",
    permissions: [
      { key: "VIEW_EMPLOYEES", label: "View Police Personnel Directory", admin: true, officer: true, constable: false },
      { key: "ADD_EMPLOYEE", label: "Register New Police Officer", admin: true, officer: false, constable: false },
      { key: "EDIT_EMPLOYEE", label: "Edit Officer Profile Details", admin: true, officer: false, constable: false },
      { key: "DELETE_EMPLOYEE", label: "Remove / Archive Officer", admin: true, officer: false, constable: false },
    ],
  },
  {
    category: "2. Duty Roster & Beat Allocation",
    permissions: [
      { key: "VIEW_DUTY", label: "View Assigned Beat & Roster", admin: true, officer: true, constable: true },
      { key: "ASSIGN_DUTY", label: "Assign Beat & Shift Duty Roster", admin: true, officer: true, constable: false },
      { key: "EDIT_ALLOCATION", label: "Edit Daily Allocation Sheet", admin: true, officer: true, constable: false },
      { key: "DOWNLOAD_SLIP", label: "Download Official Duty Slip PDF", admin: true, officer: true, constable: true },
    ],
  },
  {
    category: "3. Attendance & Muster Roll",
    permissions: [
      { key: "VIEW_ATTENDANCE", label: "View Station Attendance Register", admin: true, officer: true, constable: false },
      { key: "MARK_ATTENDANCE", label: "Mark Daily Attendance", admin: true, officer: true, constable: true },
    ],
  },
  {
    category: "4. Leave Application & Sanction",
    permissions: [
      { key: "APPLY_LEAVE", label: "Apply for Personal Leave", admin: true, officer: true, constable: true },
      { key: "APPROVE_LEAVE", label: "Sanction / Reject Leave Applications", admin: true, officer: true, constable: false },
    ],
  },
  {
    category: "5. Station Configuration & Shifts",
    permissions: [
      { key: "VIEW_HOLIDAYS", label: "View Station Holiday Calendar", admin: true, officer: true, constable: true },
      { key: "MANAGE_HOLIDAYS", label: "Add / Delete Station Holidays", admin: true, officer: false, constable: false },
      { key: "MANAGE_SHIFTS", label: "Configure Shift Timings & Slots", admin: true, officer: false, constable: false },
    ],
  },
  {
    category: "6. Administration & User Security (RBAC)",
    permissions: [
      { key: "MANAGE_USERS", label: "User Account Management & Password Reset", admin: true, officer: false, constable: false },
      { key: "MANAGE_ROLES", label: "Role Permissions & Access Control Matrix", admin: true, officer: false, constable: false },
      { key: "MANAGE_SETTINGS", label: "System Configuration & Station Info", admin: true, officer: false, constable: false },
    ],
  },
];

const RoleManagement = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Role-Based Access Control (RBAC) & Permission Scope"
        subtitle="Comprehensive security access matrix defining operational boundaries for Station SHO (Admin), Field Officers, and Constables."
        breadcrumbs={[{ label: "Role Management" }]}
      />

      {/* Role Summary Overview Cards */}
      <Row className="g-4 mb-4">
        <Col xs={12} md={4}>
          <Card className="card-custom border-0 shadow-sm h-100 border-start border-4 border-warning">
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div className="bg-warning text-police-navy rounded-circle p-2 d-flex align-items-center justify-content-center fw-bold" style={{ width: "36px", height: "36px" }}>
                  <FaUserShield />
                </div>
                <div>
                  <h6 className="fw-bold text-police-navy mb-0">ADMIN (SHO / PI)</h6>
                  <small className="text-muted" style={{ fontSize: "0.72rem" }}>Station Head Officer</small>
                </div>
              </div>
              <Badge bg="success" className="mb-2">Full Administrative Access</Badge>
              <p className="small text-muted mb-0" style={{ fontSize: "0.78rem" }}>
                Complete administrative authority over personnel records, duty rosters, leave sanctions, shifts, password resets, and security configuration.
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="card-custom border-0 shadow-sm h-100 border-start border-4 border-info">
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div className="bg-info text-white rounded-circle p-2 d-flex align-items-center justify-content-center fw-bold" style={{ width: "36px", height: "36px" }}>
                  <FaUserTie />
                </div>
                <div>
                  <h6 className="fw-bold text-police-navy mb-0">OFFICER (API / PSI)</h6>
                  <small className="text-muted" style={{ fontSize: "0.72rem" }}>Sub-Inspector & Team Lead</small>
                </div>
              </div>
              <Badge bg="info" className="mb-2">Operational Scope Allowed</Badge>
              <p className="small text-muted mb-0" style={{ fontSize: "0.78rem" }}>
                Allowed to assign beat duties, approve constable team leaves, view directory, and mark attendance. Restricted from user administration and system settings.
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="card-custom border-0 shadow-sm h-100 border-start border-4 border-secondary">
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div className="bg-secondary text-white rounded-circle p-2 d-flex align-items-center justify-content-center fw-bold" style={{ width: "36px", height: "36px" }}>
                  <FaUser />
                </div>
                <div>
                  <h6 className="fw-bold text-police-navy mb-0">CONSTABLE / STAFF</h6>
                  <small className="text-muted" style={{ fontSize: "0.72rem" }}>Field Constable & Driver</small>
                </div>
              </div>
              <Badge bg="secondary" className="mb-2">Self-Service Access Only</Badge>
              <p className="small text-muted mb-0" style={{ fontSize: "0.78rem" }}>
                Restricted strictly to viewing personal beat duty, marking own attendance, applying for leave, and downloading duty slips.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Permission Matrix Table */}
      <Card className="card-custom border-0 shadow-sm">
        <Card.Header className="bg-body border-0 pt-4 px-4 pb-0 d-flex align-items-center justify-content-between">
          <div>
            <h5 className="fw-bold mb-0 text-police-navy">Security Access Control Matrix</h5>
            <small className="text-muted">Enforced at Spring Boot API endpoints and React UI routes</small>
          </div>
        </Card.Header>
        <Card.Body className="p-4">
          <div className="table-responsive rounded-3 border">
            <Table hover className="table-police mb-0 align-middle">
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Permission Action Scope</th>
                  <th className="text-center" style={{ width: "20%" }}>ADMIN (SHO)</th>
                  <th className="text-center" style={{ width: "20%" }}>OFFICER (PI/PSI)</th>
                  <th className="text-center" style={{ width: "20%" }}>CONSTABLE</th>
                </tr>
              </thead>
              <tbody>
                {ROLE_PERMISSIONS.map((group, gIdx) => (
                  <React.Fragment key={gIdx}>
                    <tr className="bg-light fw-bold text-police-navy">
                      <td colSpan={4} className="py-2 px-3 bg-body-secondary text-uppercase small tracking-wide">
                        {group.category}
                      </td>
                    </tr>
                    {group.permissions.map((perm) => (
                      <tr key={perm.key}>
                        <td className="fw-semibold text-police-navy ps-4">
                          {perm.label}
                        </td>
                        <td className="text-center">
                          {perm.admin ? (
                            <Badge bg="success" className="px-3 py-1 d-inline-flex align-items-center gap-1">
                              <FaCheckCircle /> Allowed
                            </Badge>
                          ) : (
                            <Badge bg="danger" className="px-3 py-1 d-inline-flex align-items-center gap-1">
                              <FaTimesCircle /> Restricted
                            </Badge>
                          )}
                        </td>
                        <td className="text-center">
                          {perm.officer ? (
                            <Badge bg="success" className="px-3 py-1 d-inline-flex align-items-center gap-1">
                              <FaCheckCircle /> Allowed
                            </Badge>
                          ) : (
                            <Badge bg="secondary" className="px-3 py-1 d-inline-flex align-items-center gap-1">
                              <FaLock /> Restricted
                            </Badge>
                          )}
                        </td>
                        <td className="text-center">
                          {perm.constable ? (
                            <Badge bg="success" className="px-3 py-1 d-inline-flex align-items-center gap-1">
                              <FaCheckCircle /> Allowed
                            </Badge>
                          ) : (
                            <Badge bg="secondary" className="px-3 py-1 d-inline-flex align-items-center gap-1">
                              <FaLock /> Restricted
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default RoleManagement;
