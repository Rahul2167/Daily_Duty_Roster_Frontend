import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Badge, InputGroup } from "react-bootstrap";
import {
  FaUserPlus,
  FaFileCsv,
  FaFilePdf,
  FaEye,
  FaEdit,
  FaTrash,
  FaSearch,
  FaFilter,
  FaUserShield,
} from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import StatusBadge from "../../components/Common/StatusBadge";
import DataTable from "../../components/DataTable";
import EmployeeForm from "./EmployeeForm";
import ConfirmationModal from "../../components/ConfirmationModal";
import { exportToCSV } from "../../utils/csvExport";
import { exportToPDF } from "../../utils/pdfExport";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";

const EmployeeList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const { employees, deleteEmployee, stationInfo } = useData();

  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [rankFilter, setRankFilter] = useState("ALL");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Filtered employees
  const filteredEmployees = (employees || []).filter((emp) => {
    if (!emp) return false;

    // Department check
    if (departmentFilter !== "ALL") {
      const dept = emp.department || emp.designation || emp.policeStationName || "";
      if (!dept.toLowerCase().includes(departmentFilter.toLowerCase())) return false;
    }

    // Status check
    if (statusFilter !== "ALL") {
      const empStatus = (emp.status || "").toUpperCase();
      const filterStatus = statusFilter.toUpperCase();
      if (filterStatus === "ACTIVE" && !empStatus.includes("ACTIVE")) return false;
      if (filterStatus === "ON LEAVE" && (!empStatus.includes("LEAVE") && !empStatus.includes("ON_LEAVE"))) return false;
      if (filterStatus === "SUSPENDED" && !empStatus.includes("SUSPEND")) return false;
    }

    // Rank check
    if (rankFilter !== "ALL") {
      const empRank = (emp.rank || "").toLowerCase();
      if (!empRank.includes(rankFilter.toLowerCase())) return false;
    }

    return true;
  });

  const handleExportCSV = () => {
    const exportData = filteredEmployees.map((e) => ({
      "Employee ID": e.employeeId || e.id,
      "Buckle Number": e.buckleNumber,
      Name: e.name,
      Rank: e.rank,
      Mobile: e.mobileNumber || e.mobile,
      Email: e.email,
      Department: e.department || e.designation || "Law & Order",
      Status: e.status,
    }));
    exportToCSV(exportData, "Police_Officers_List.csv");
  };

  const handleExportPDF = () => {
    const columns = [
      { header: "EMP ID", key: "employeeId" },
      { header: "Buckle No", key: "buckleNumber" },
      { header: "Officer Name", key: "name" },
      { header: "Rank", key: "rank" },
      { header: "Department", key: "designation" },
      { header: "Mobile", key: "mobileNumber" },
      { header: "Status", key: "status" },
    ];
    exportToPDF("Official Police Personnel Register", columns, filteredEmployees, stationInfo);
  };

  const tableColumns = [
    {
      header: "Employee ID",
      key: "employeeId",
      sortable: true,
      render: (row) => <span className="fw-bold text-police-navy">{row.employeeId || row.id}</span>,
    },
    {
      header: "Buckle Number",
      key: "buckleNumber",
      sortable: true,
      render: (row) => <Badge bg="dark" className="px-2 py-1">{row.buckleNumber || "BC-000"}</Badge>,
    },
    {
      header: "Name",
      key: "name",
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-bold text-police-navy">{row.name}</div>
          <small className="text-muted d-block">{row.email || `${row.employeeId || row.id}@police.gov.in`}</small>
        </div>
      ),
    },
    {
      header: "Rank",
      key: "rank",
      sortable: true,
      render: (row) => <span className="fw-semibold">{row.rank || "Officer"}</span>,
    },
    {
      header: "Mobile",
      key: "mobileNumber",
      render: (row) => <span className="small text-muted">{row.mobileNumber || row.mobile || "+91 98201 12345"}</span>,
    },
    {
      header: "Department",
      key: "department",
      sortable: true,
      render: (row) => <Badge bg="primary" className="bg-police-navy">{row.department || row.designation || "Law & Order"}</Badge>,
    },
    {
      header: "Status",
      key: "status",
      sortable: true,
      render: (row) => <StatusBadge status={row.status || "ACTIVE"} />,
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div className="d-flex gap-1">
          <Button
            variant="outline-info"
            size="sm"
            className="rounded-circle p-1 d-flex align-items-center justify-content-center"
            style={{ width: "30px", height: "30px" }}
            onClick={() => navigate(`/employees/view/${row.id}`)}
            title="View Officer Profile"
          >
            <FaEye />
          </Button>
          <Button
            variant="outline-primary"
            size="sm"
            className="rounded-circle p-1 d-flex align-items-center justify-content-center"
            style={{ width: "30px", height: "30px" }}
            onClick={() => {
              setEditingEmployee(row);
              setShowAddModal(true);
            }}
            title="Edit Officer Details"
          >
            <FaEdit />
          </Button>
          <Button
            variant="outline-danger"
            size="sm"
            className="rounded-circle p-1 d-flex align-items-center justify-content-center"
            style={{ width: "30px", height: "30px" }}
            onClick={() => setDeletingId(row.id)}
            title="Remove Officer"
          >
            <FaTrash />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Police Personnel Directory"
        subtitle="Complete database of officers, buckle numbers, ranks, and active duty statuses."
        breadcrumbs={[{ label: "Employees" }]}
        actions={
          <div className="d-flex gap-2 flex-wrap">
            <Button
              variant="outline-success"
              className="fw-bold rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={handleExportCSV}
            >
              <FaFileCsv /> Export Excel
            </Button>
            <Button
              variant="outline-danger"
              className="fw-bold rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={handleExportPDF}
            >
              <FaFilePdf /> Export PDF
            </Button>
            <Button
              variant="warning"
              className="fw-bold text-police-navy rounded-pill shadow-sm d-flex align-items-center gap-2"
              onClick={() => {
                setEditingEmployee(null);
                setShowAddModal(true);
              }}
            >
              <FaUserPlus /> Add New Officer
            </Button>
          </div>
        }
      />

      {/* Filters Card */}
      <Card className="card-custom mb-4 border-0 shadow-sm">
        <Card.Body className="p-3">
          <Row className="g-3 align-items-center">
            <Col xs={12} sm={4} lg={3}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted mb-1">
                  <FaFilter className="me-1" /> Filter by Department
                </Form.Label>
                <Form.Select
                  size="sm"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="rounded-3"
                >
                  <option value="ALL">All Departments</option>
                  <option value="Administration">Administration</option>
                  <option value="Law & Order">Law & Order</option>
                  <option value="Crime Branch">Crime Branch</option>
                  <option value="Cyber Cell">Cyber Cell</option>
                  <option value="Traffic">Traffic</option>
                  <option value="Beat Operations">Beat Operations</option>
                  <option value="CCTNS & Records">CCTNS & Records</option>
                  <option value="Transport">Transport</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} sm={4} lg={3}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted mb-1">Filter by Status</Form.Label>
                <Form.Select
                  size="sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-3"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Active">Active Duty</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Suspended">Suspended</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} sm={4} lg={3}>
              <Form.Group>
                <Form.Label className="small fw-bold text-muted mb-1">Filter by Rank</Form.Label>
                <Form.Select
                  size="sm"
                  value={rankFilter}
                  onChange={(e) => setRankFilter(e.target.value)}
                  className="rounded-3"
                >
                  <option value="ALL">All Ranks</option>
                  <option value="IPS">IPS Senior Inspector</option>
                  <option value="Inspector">Inspector / API</option>
                  <option value="PSI">Police Sub-Inspector (PSI)</option>
                  <option value="Head Constable">Head Constable</option>
                  <option value="Constable">Constable</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} lg={3} className="text-lg-end mt-lg-4">
              <Button
                variant="link"
                size="sm"
                className="text-police-navy fw-semibold p-0 text-decoration-none"
                onClick={() => {
                  setDepartmentFilter("ALL");
                  setStatusFilter("ALL");
                  setRankFilter("ALL");
                }}
              >
                Reset All Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Main Table */}
      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4">
          <DataTable
            columns={tableColumns}
            data={filteredEmployees}
            searchable={true}
            searchPlaceholder="Search by name, buckle number, mobile, rank..."
            itemsPerPage={8}
          />
        </Card.Body>
      </Card>

      {/* Floating Add Employee Action Button for Mobile */}
      <Button
        variant="warning"
        className="d-md-none position-fixed bottom-0 end-0 m-4 rounded-circle shadow-lg d-flex align-items-center justify-content-center text-police-navy"
        style={{ width: "56px", height: "56px", zIndex: 1040, fontSize: "1.5rem" }}
        onClick={() => {
          setEditingEmployee(null);
          setShowAddModal(true);
        }}
      >
        <FaUserPlus />
      </Button>

      {/* Add / Edit Form Modal */}
      <EmployeeForm
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        employee={editingEmployee}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        show={!!deletingId}
        onHide={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteEmployee(deletingId);
        }}
        title="Remove Police Officer Record"
        message="Are you sure you want to remove this officer from the station personnel register? This action cannot be undone."
        confirmText="Remove Officer"
        confirmVariant="danger"
      />
    </motion.div>
  );
};

export default EmployeeList;
