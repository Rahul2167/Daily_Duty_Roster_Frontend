import React from "react";
import { Card, Badge, Table } from "react-bootstrap";
import { FaShieldAlt, FaHistory } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import DataTable from "../../components/DataTable";
import { motion } from "framer-motion";

const AuditLogs = () => {
  const { auditLogs } = useData();

  const tableColumns = [
    {
      header: "Log ID",
      key: "id",
      sortable: true,
      render: (row) => <Badge bg="dark">{row.id}</Badge>,
    },
    {
      header: "Timestamp",
      key: "timestamp",
      sortable: true,
      render: (row) => <span className="small text-muted fw-medium">{row.timestamp}</span>,
    },
    {
      header: "User Officer",
      key: "user",
      sortable: true,
      render: (row) => <span className="fw-bold text-police-navy">{row.user}</span>,
    },
    {
      header: "Role",
      key: "role",
      sortable: true,
      render: (row) => (
        <Badge bg={row.role === "ADMIN" ? "danger" : row.role === "OFFICER" ? "primary" : row.role === "DATA_ENTRY" ? "warning" : "secondary"}>
          {row.role}
        </Badge>
      ),
    },
    {
      header: "Action Recorded",
      key: "action",
      sortable: true,
      render: (row) => <span className="fw-medium text-body">{row.action}</span>,
    },
    {
      header: "IP Address",
      key: "ipAddress",
      render: (row) => <small className="text-muted">{row.ipAddress}</small>,
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="System Security & Action Audit Logs"
        subtitle="Complete chronological audit trail of officer logins, duty assignments, leave approvals, and system configuration edits."
        breadcrumbs={[{ label: "Audit Logs" }]}
      />

      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4">
          <DataTable
            columns={tableColumns}
            data={auditLogs}
            searchable={true}
            searchPlaceholder="Search by user, action, role, timestamp..."
            itemsPerPage={8}
          />
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default AuditLogs;
