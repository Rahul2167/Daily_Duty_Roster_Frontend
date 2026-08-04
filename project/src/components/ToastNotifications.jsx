import React from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import { useData } from "../context/DataContext";
import { FaShieldAlt } from "react-icons/fa";

const ToastNotifications = () => {
  const { toastMessage, clearToast } = useData();

  if (!toastMessage) return null;

  const bgVariantMap = {
    success: "success",
    danger: "danger",
    warning: "warning",
    info: "primary",
  };

  return (
    <ToastContainer position="top-end" className="p-3" style={{ zIndex: 2000 }}>
      <Toast
        onClose={clearToast}
        show={true}
        delay={4000}
        autohide
        bg={bgVariantMap[toastMessage.type] || "dark"}
        className="text-white shadow-lg rounded-3 border-0"
      >
        <Toast.Header closeButton={true} className="bg-police-navy text-white border-0">
          <FaShieldAlt className="me-2 text-warning" />
          <strong className="me-auto">Police Station Portal</strong>
          <small className="text-white-50">Just now</small>
        </Toast.Header>
        <Toast.Body className="fw-medium">{toastMessage.message}</Toast.Body>
      </Toast>
    </ToastContainer>
  );
};

export default ToastNotifications;
