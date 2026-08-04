import React, { useState } from "react";
import { Card, Button, Form, Badge, Modal, Alert } from "react-bootstrap";
import { FaKey, FaCheckCircle, FaUserLock, FaInfoCircle, FaIdBadge } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import DataTable from "../../components/DataTable";
import { motion } from "framer-motion";

const UserManagement = () => {
  const { employees, resetUserPassword, updateUserRole } = useData();

  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState("police123");
  const [resetSuccess, setResetSuccess] = useState(null); // { buckleUsername, password }

  const handleOpenResetModal = (user) => {
    setSelectedUser(user);
    setNewPassword("police123");
    setResetSuccess(null);
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (selectedUser) {
      await resetUserPassword(selectedUser.id, newPassword);
      const buckleUsername = (selectedUser.buckleNumber || "").toLowerCase();
      setResetSuccess({ buckleUsername, password: newPassword, name: selectedUser.name });
      setSelectedUser(null);
    }
  };

  // Derive the login username from buckle number
  const getBuckleUsername = (row) => {
    return row.buckleNumber ? row.buckleNumber.toLowerCase() : "—";
  };

  const tableColumns = [
    {
      header: "Employee ID",
      key: "id",
      sortable: true,
      render: (row) => <span className="fw-bold text-police-navy">{row.employeeId || row.id}</span>,
    },
    {
      header: "User Officer",
      key: "name",
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-bold text-police-navy">{row.name}</div>
          <small className="text-muted">{row.email || `${row.employeeId || row.id}@police.gov.in`}</small>
        </div>
      ),
    },
    {
      header: "Login Username",
      key: "buckleNumber",
      render: (row) => (
        <div>
          <Badge bg="dark" className="mb-1 d-block" style={{ fontSize: "0.75rem" }}>
            <FaIdBadge className="me-1" />{row.buckleNumber || "BC-000"}
          </Badge>
          <small className="text-muted" style={{ fontSize: "0.7rem" }}>
            Login: <code className="text-police-navy fw-bold">{getBuckleUsername(row)}</code>
          </small>
        </div>
      ),
    },
    {
      header: "Assigned System Role",
      key: "role",
      sortable: true,
      render: (row) => (
        <Form.Select
          size="sm"
          value={row.role || "ROLE_EMPLOYEE"}
          onChange={(e) => updateUserRole(row.id, e.target.value)}
          style={{ width: "165px" }}
          className="fw-bold text-police-navy rounded-3"
        >
          <option value="ROLE_ADMIN">ADMIN (SHO)</option>
          <option value="ROLE_OFFICER">OFFICER (PSI/API/PI)</option>
          <option value="ROLE_EMPLOYEE">CONSTABLE / STAFF</option>
        </Form.Select>
      ),
    },
    {
      header: "Status",
      key: "status",
      render: () => <Badge bg="success">Active User</Badge>,
    },
    {
      header: "Security Actions",
      key: "actions",
      render: (row) => (
        <Button
          variant="outline-danger"
          size="sm"
          className="rounded-pill d-flex align-items-center gap-1 fw-semibold"
          onClick={() => handleOpenResetModal(row)}
        >
          <FaKey /> Reset Password
        </Button>
      ),
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="System User Account Management"
        subtitle="Admin control panel to manage officer portal access accounts, assign RBAC roles, and issue password resets."
        breadcrumbs={[{ label: "User Management" }]}
      />

      {/* Success Banner after reset */}
      {resetSuccess && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Alert
            variant="success"
            dismissible
            onClose={() => setResetSuccess(null)}
            className="rounded-3 border-0 shadow-sm mb-3"
          >
            <div className="d-flex align-items-start gap-2">
              <FaCheckCircle className="text-success mt-1 flex-shrink-0" />
              <div>
                <div className="fw-bold">Password Reset Successful — {resetSuccess.name}</div>
                <div className="mt-1">
                  <span className="me-3">
                    🔑 <strong>Login Username:</strong>{" "}
                    <code className="bg-success bg-opacity-10 px-2 py-1 rounded">{resetSuccess.buckleUsername}</code>
                  </span>
                  <span>
                    🔐 <strong>Password:</strong>{" "}
                    <code className="bg-success bg-opacity-10 px-2 py-1 rounded">{resetSuccess.password}</code>
                  </span>
                </div>
                <small className="text-muted mt-1 d-block">
                  Share these credentials with the officer to log in at the Police Portal.
                </small>
              </div>
            </div>
          </Alert>
        </motion.div>
      )}

      {/* Info Banner */}
      <Alert variant="info" className="rounded-3 border-0 shadow-sm mb-3 py-2">
        <div className="d-flex align-items-center gap-2 small">
          <FaInfoCircle className="flex-shrink-0" />
          <span>
            <strong>Login Username = Buckle Number</strong> (e.g. BC-8890 → login as{" "}
            <code>bc-8890</code>). Reset password to activate the account.
          </span>
        </div>
      </Alert>

      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4">
          <DataTable
            columns={tableColumns}
            data={employees}
            searchable={true}
            searchPlaceholder="Search officer name, buckle number, role..."
            itemsPerPage={8}
          />
        </Card.Body>
      </Card>

      {/* Reset Password Modal */}
      {selectedUser && (
        <Modal show={true} onHide={() => setSelectedUser(null)} centered backdrop="static">
          <Modal.Header closeButton className="bg-police-navy text-white">
            <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
              <FaUserLock className="text-warning" /> Reset Password — {selectedUser.name}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleConfirmReset}>
            <Modal.Body className="p-4">
              {/* Officer Info */}
              <div className="p-3 mb-3 rounded-3 border bg-light">
                <div className="fw-bold text-police-navy fs-6">{selectedUser.rank} {selectedUser.name}</div>
                <div className="d-flex gap-3 mt-1">
                  <small className="text-muted">
                    <strong>Buckle No:</strong> {selectedUser.buckleNumber || "BC-000"}
                  </small>
                  <small className="text-muted">|</small>
                  <small className="text-muted">
                    <strong>Login Username:</strong>{" "}
                    <code className="text-police-navy fw-bold">{getBuckleUsername(selectedUser)}</code>
                  </small>
                </div>
              </div>

              {/* Login instructions box */}
              <Alert variant="warning" className="py-2 mb-3 rounded-3 border-0 small">
                <FaInfoCircle className="me-1" />
                After reset, the officer logs in with:
                <div className="mt-1">
                  <strong>Username:</strong> <code>{getBuckleUsername(selectedUser)}</code> &nbsp;|&nbsp;
                  <strong>Password:</strong> <code>police123</code> (or your new password)
                </div>
              </Alert>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Enter New Password *</Form.Label>
                <Form.Control
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="police123"
                  required
                  className="rounded-3"
                  style={{ fontFamily: "monospace" }}
                />
                <Form.Text className="text-muted">
                  Default temporary password is <code>police123</code>.
                </Form.Text>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setSelectedUser(null)} className="rounded-pill px-4">
                Cancel
              </Button>
              <Button type="submit" variant="danger" className="rounded-pill px-4 fw-bold d-flex align-items-center gap-2">
                <FaCheckCircle /> Confirm Password Reset
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      )}
    </motion.div>
  );
};

export default UserManagement;
