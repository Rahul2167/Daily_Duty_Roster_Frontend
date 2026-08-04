import React from "react";
import { Link } from "react-router-dom";
import { Button } from "react-bootstrap";
import { FaShieldAlt, FaHome } from "react-icons/fa";

const NotFound = () => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center min-vh-100 text-center p-4">
      <div className="stat-icon-wrapper bg-police-navy bg-opacity-10 text-police-navy mb-4" style={{ width: "90px", height: "90px", fontSize: "3rem" }}>
        <FaShieldAlt />
      </div>
      <h1 className="display-4 fw-extrabold text-police-navy mb-2">404 - Precinct Route Not Found</h1>
      <p className="text-muted mb-4 max-w-md">
        The requested police station portal section does not exist or has been relocated by system administration.
      </p>
      <Button as={Link} to="/dashboard" variant="warning" size="lg" className="rounded-pill px-4 fw-bold text-police-navy shadow">
        <FaHome className="me-2" /> Return to Command Dashboard
      </Button>
    </div>
  );
};

export default NotFound;
