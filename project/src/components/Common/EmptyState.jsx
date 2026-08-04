import React from "react";
import { FaShieldAlt } from "react-icons/fa";

const EmptyState = ({ title = "No Records Found", message = "There are no entries available for this view.", action }) => {
  return (
    <div className="text-center p-5 card-custom bg-body rounded-4">
      <div className="stat-icon-wrapper bg-police-navy bg-opacity-10 text-police-navy mx-auto mb-3" style={{ width: "64px", height: "64px", fontSize: "2rem" }}>
        <FaShieldAlt />
      </div>
      <h5 className="fw-bold mb-2">{title}</h5>
      <p className="text-muted small mb-3">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
