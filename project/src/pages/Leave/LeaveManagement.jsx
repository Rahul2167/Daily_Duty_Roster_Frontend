import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Modal } from "react-bootstrap";
import {
  FaCheck,
  FaTimes,
  FaEye,
  FaPlus,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/Common/StatusBadge";
import DataTable from "../../components/DataTable";
import ApplyLeaveModal from "./ApplyLeaveModal";
import { motion } from "framer-motion";

const LeaveManagement = () => {
  const { user } = useAuth();
  const { leaves, approveLeave, rejectLeave } = useData();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [viewingLeave, setViewingLeave] = useState(null);

  const formattedRole = (user?.role || "ADMIN").replace(/^ROLE_/, "").toUpperCase();
  const isConstable = formattedRole === "CONSTABLE" || formattedRole === "EMPLOYEE";

  // Constable can ONLY view their own leave applications
  const relevantLeaves = isConstable
    ? (leaves || []).filter((l) => {
        const empIdMatch = l.employeeId && (String(l.employeeId) === String(user?.employeeId) || String(l.employeeId) === String(user?.id));
        const buckleMatch = l.employeeBuckleNumber && user?.buckleNumber && l.employeeBuckleNumber.toLowerCase() === user.buckleNumber.toLowerCase();
        const nameMatch = l.employeeName && user?.name && l.employeeName.toLowerCase().includes(user.name.toLowerCase());
        return empIdMatch || buckleMatch || nameMatch;
      })
    : (leaves || []);

  const pendingCount = relevantLeaves.filter((l) => (l.status || "").toUpperCase() === "PENDING").length;
  const approvedCount = relevantLeaves.filter((l) => (l.status || "").toUpperCase() === "APPROVED").length;
  const rejectedCount = relevantLeaves.filter((l) => (l.status || "").toUpperCase() === "REJECTED").length;

  const filteredLeaves = relevantLeaves.filter((l) => {
    if (statusFilter !== "ALL" && (l.status || "").toUpperCase() !== statusFilter.toUpperCase()) return false;
    return true;
  });

  const tableColumns = [
    {
      header: "Employee Officer",
      key: "employeeName",
      sortable: true,
      render: (row) => {
        const empName = row.employeeName || row.name || "Police Officer";
        const empRank = row.employeeRank || row.rank || "";
        const empBuckle = row.employeeBuckleNumber || row.buckleNumber || "BC-000";
        return (
          <div>
            <div className="fw-bold text-police-navy">{empName}</div>
            <small className="text-muted fw-semibold">
              {empRank ? `${empRank} • ` : ""}{empBuckle}
            </small>
          </div>
        );
      },
    },
    {
      header: "Leave Type",
      key: "leaveType",
      sortable: true,
      render: (row) => <span className="fw-semibold">{row.leaveType}</span>,
    },
    {
      header: "Duration",
      key: "startDate",
      sortable: true,
      render: (row) => (
        <span className="small text-muted fw-medium">
          {row.startDate} to {row.endDate}
        </span>
      ),
    },
    {
      header: "Reason",
      key: "reason",
      render: (row) => (
        <span className="small text-body-secondary fst-italic text-truncate d-block" style={{ maxWidth: "200px" }}>
          "{row.reason}"
        </span>
      ),
    },
    {
      header: "Status",
      key: "status",
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => {
        const isPending = (row.status || "").toUpperCase() === "PENDING";
        return (
          <div className="d-flex gap-1">
            <Button
              variant="outline-info"
              size="sm"
              className="rounded-circle p-1 d-flex align-items-center justify-content-center"
              style={{ width: "30px", height: "30px" }}
              onClick={() => setViewingLeave(row)}
              title="View Details"
            >
              <FaEye />
            </Button>
            {isPending && !isConstable && (
              <>
                <Button
                  variant="success"
                  size="sm"
                  className="rounded-circle p-1 d-flex align-items-center justify-content-center"
                  style={{ width: "30px", height: "30px" }}
                  onClick={() => approveLeave(row.id)}
                  title="Approve Leave"
                >
                  <FaCheck />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  className="rounded-circle p-1 d-flex align-items-center justify-content-center"
                  style={{ width: "30px", height: "30px" }}
                  onClick={() => rejectLeave(row.id)}
                  title="Reject Leave"
                >
                  <FaTimes />
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Leave Management Center"
        subtitle="Review, approve, and audit officer casual, medical, and earned leave requests."
        breadcrumbs={[{ label: "Leave Management" }]}
        actions={
          <Button
            variant="warning"
            className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
            onClick={() => setShowApplyModal(true)}
          >
            <FaPlus /> Apply Officer Leave
          </Button>
        }
      />

      {/* KPI Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <StatCard title="Pending Approvals" value={pendingCount} icon={<FaClock />} color="warning" subtitle="Awaiting SHO Action" />
        </Col>
        <Col xs={12} md={4}>
          <StatCard title="Approved Leaves" value={approvedCount} icon={<FaCheckCircle />} color="success" subtitle="Sanctioned Requests" />
        </Col>
        <Col xs={12} md={4}>
          <StatCard title="Rejected Requests" value={rejectedCount} icon={<FaTimesCircle />} color="danger" subtitle="Declined Applications" />
        </Col>
      </Row>

      {/* Filters */}
      <Card className="card-custom mb-4 border-0 shadow-sm">
        <Card.Body className="p-3">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-muted">Filter by Status:</span>
              <Form.Select
                size="sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: "200px" }}
                className="rounded-3"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </Form.Select>
            </div>
            <span className="small text-muted">
              Total Applications: <strong className="text-police-navy">{filteredLeaves.length}</strong>
            </span>
          </div>
        </Card.Body>
      </Card>

      {/* Table */}
      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4">
          <DataTable
            columns={tableColumns}
            data={filteredLeaves}
            searchable={true}
            searchPlaceholder="Search by officer name, leave type, reason..."
            itemsPerPage={8}
          />
        </Card.Body>
      </Card>

      {/* Apply Leave Modal */}
      <ApplyLeaveModal show={showApplyModal} onHide={() => setShowApplyModal(false)} />

      {/* View Leave Modal */}
      {viewingLeave && (
        <Modal show={true} onHide={() => setViewingLeave(null)} centered>
          <Modal.Header closeButton className="bg-police-navy text-white">
            <Modal.Title className="fw-bold fs-5">Leave Request Details</Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4">
            <div className="mb-3">
              <h5 className="fw-bold text-police-navy mb-1">
                {viewingLeave.employeeName || viewingLeave.name || "Police Officer"}
              </h5>
              <small className="text-muted fw-semibold">
                {viewingLeave.employeeRank || viewingLeave.rank || ""} ({viewingLeave.employeeBuckleNumber || viewingLeave.buckleNumber || "BC-000"})
              </small>
            </div>
            <hr />
            <div className="space-y-2 text-muted small">
              <div><strong>Category:</strong> {viewingLeave.leaveType}</div>
              <div><strong>Dates:</strong> {viewingLeave.startDate} to {viewingLeave.endDate}</div>
              <div><strong>Status:</strong> <StatusBadge status={viewingLeave.status} /></div>
              <div><strong>Processed By:</strong> {viewingLeave.approvedBy || "--"}</div>
              <div className="mt-3 p-3 rounded bg-body-tertiary border text-dark">
                <strong>Reason:</strong>
                <p className="mb-0 mt-1 fst-italic">"{viewingLeave.reason}"</p>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            {(viewingLeave.status || "").toUpperCase() === "PENDING" && (
              <>
                <Button
                  variant="success"
                  onClick={() => {
                    approveLeave(viewingLeave.id);
                    setViewingLeave(null);
                  }}
                  className="rounded-pill px-4"
                >
                  Approve
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    rejectLeave(viewingLeave.id);
                    setViewingLeave(null);
                  }}
                  className="rounded-pill px-4"
                >
                  Reject
                </Button>
              </>
            )}
            <Button variant="secondary" onClick={() => setViewingLeave(null)} className="rounded-pill px-4">
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </motion.div>
  );
};

export default LeaveManagement;
