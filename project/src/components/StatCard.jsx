import React from "react";
import { Card } from "react-bootstrap";
import { motion } from "framer-motion";

const StatCard = ({ title, value, icon, color = "primary", subtitle, trend }) => {
  const colorMap = {
    primary: { bg: "bg-primary-subtle", text: "text-primary", border: "border-primary" },
    success: { bg: "bg-success-subtle", text: "text-success", border: "border-success" },
    danger: { bg: "bg-danger-subtle", text: "text-danger", border: "border-danger" },
    warning: { bg: "bg-warning-subtle", text: "text-warning-emphasis", border: "border-warning" },
    info: { bg: "bg-info-subtle", text: "text-info-emphasis", border: "border-info" },
    navy: { bg: "bg-police-navy bg-opacity-10", text: "text-police-navy", border: "border-navy" },
    accent: { bg: "bg-police-accent bg-opacity-10", text: "text-police-accent", border: "border-accent" },
    purple: { bg: "bg-purple-subtle", text: "text-purple", border: "border-purple" },
  };

  const currentTheme = colorMap[color] || colorMap.primary;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="card-custom border-0 h-100 shadow-sm overflow-hidden">
        <Card.Body className="p-3 p-xl-4 d-flex align-items-center justify-content-between">
          <div>
            <span className="text-muted small fw-semibold text-uppercase tracking-wider d-block mb-1">
              {title}
            </span>
            <h2 className="fw-bold mb-0 text-body">{value}</h2>
            {subtitle && (
              <span className="small text-muted mt-1 d-block">
                {trend && <span className="fw-bold text-success me-1">{trend}</span>}
                {subtitle}
              </span>
            )}
          </div>
          <div className={`stat-icon-wrapper ${currentTheme.bg} ${currentTheme.text} shadow-sm`}>
            {icon}
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default StatCard;
