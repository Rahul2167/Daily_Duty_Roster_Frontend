import React, { useState } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { FaCog, FaSun, FaMoon, FaGlobe, FaEnvelope, FaBell, FaSave } from "react-icons/fa";
import { useTheme } from "../../context/ThemeContext";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import { motion } from "framer-motion";

const Settings = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { showToast } = useData();

  const [language, setLanguage] = useState("English");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [autoDutyNotify, setAutoDutyNotify] = useState(true);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    showToast("Station System Settings saved successfully!", "success");
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Station System Settings"
        subtitle="Customize display themes, station default language, alert preferences, and security policies."
        breadcrumbs={[{ label: "Settings" }]}
      />

      <Row className="g-4">
        {/* Theme Settings */}
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">
                <FaSun className="me-2 text-warning" /> Appearance & Theme Mode
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between p-3 rounded-3 border bg-body-tertiary mb-3">
                <div>
                  <strong className="text-police-navy d-block">Dark / Light Interface Mode</strong>
                  <small className="text-muted">Current Theme: {isDark ? "Dark Theme" : "Light Theme"}</small>
                </div>
                <Button
                  variant={isDark ? "warning" : "dark"}
                  className="rounded-pill px-4 fw-bold"
                  onClick={toggleTheme}
                >
                  {isDark ? <FaSun className="me-1" /> : <FaMoon className="me-1" />}
                  Switch to {isDark ? "Light" : "Dark"} Mode
                </Button>
              </div>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Primary Accent Color Theme</Form.Label>
                <div className="d-flex gap-2">
                  <div className="p-3 rounded-circle bg-police-navy shadow-sm cursor-pointer border border-2 border-white" style={{ width: "36px", height: "36px" }} title="Police Navy" />
                  <div className="p-3 rounded-circle bg-warning shadow-sm cursor-pointer border border-2 border-white" style={{ width: "36px", height: "36px" }} title="Police Gold Accent" />
                  <div className="p-3 rounded-circle bg-success shadow-sm cursor-pointer border border-2 border-white" style={{ width: "36px", height: "36px" }} title="Emerald Green" />
                </div>
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>

        {/* Language & Regional Settings */}
        <Col xs={12} lg={6}>
          <Card className="card-custom border-0 shadow-sm h-100">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">
                <FaGlobe className="me-2 text-primary" /> Station Language & Localization
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Station System Language</Form.Label>
                <Form.Select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-3"
                >
                  <option value="English">English (Official Standard)</option>
                  <option value="Hindi">हिंदी (Hindi)</option>
                  <option value="Marathi">मराठी (Marathi)</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Time Zone</Form.Label>
                <Form.Control type="text" value="Asia/Kolkata (IST +05:30)" readOnly className="bg-body-secondary" />
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>

        {/* Alerts & Notification Settings */}
        <Col xs={12}>
          <Card className="card-custom border-0 shadow-sm">
            <Card.Header className="bg-body border-0 pt-4 px-4 pb-0">
              <h5 className="fw-bold mb-0 text-police-navy">
                <FaBell className="me-2 text-warning" /> Operational Alert & Notification Preferences
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <Form onSubmit={handleSaveSettings}>
                <Form.Check
                  type="switch"
                  id="email-alerts"
                  label="Send Email Notifications for Emergency Duty Roster Updates"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="mb-3"
                />

                <Form.Check
                  type="switch"
                  id="sms-alerts"
                  label="Send SMS Dispatch Alerts for Night Shift Officers"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="mb-3"
                />

                <Form.Check
                  type="switch"
                  id="auto-duty"
                  label="Auto-notify Officers when Leave is Approved or Rejected"
                  checked={autoDutyNotify}
                  onChange={(e) => setAutoDutyNotify(e.target.checked)}
                  className="mb-4"
                />

                <Button type="submit" variant="warning" className="rounded-pill px-4 fw-bold text-police-navy shadow-sm">
                  <FaSave /> Save Preferences
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </motion.div>
  );
};

export default Settings;
