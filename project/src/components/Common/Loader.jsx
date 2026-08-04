import React from "react";
import { Spinner } from "react-bootstrap";

const Loader = ({ label = "Loading station records..." }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center p-5">
      <Spinner animation="border" variant="primary" style={{ width: "3rem", height: "3rem" }} />
      <span className="mt-3 text-muted small fw-semibold">{label}</span>
    </div>
  );
};

export default Loader;
