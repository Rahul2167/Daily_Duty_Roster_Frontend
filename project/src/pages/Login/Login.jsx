import React, { useState, useCallback } from "react";
import { Form, Button, Card, InputGroup, Badge, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  FaShieldAlt, FaUser, FaLock, FaEye, FaEyeSlash,
  FaUserShield, FaUserTie, FaBolt, FaInfoCircle
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { motion } from "framer-motion";

// ── Demo Accounts ────────────────────────────────────────────────────────────
// Admin uses badge/service number as username.
// Constables/Employees use their BUCKLE NUMBER (lowercase) after admin resets password.
const DEMO_ACCOUNTS = [
  {
    label: "Admin (SHO)",
    username: "2167",       // Admin badge/service number — NOT buckle number
    password: "Admin",
    role: "ADMIN",
    color: "warning",
    icon: <FaUserShield />,
    hint: "Username: 2167",
  },
  {
    label: "Officer (PI)",
    username: "officer.sushila",
    password: "police123",
    role: "OFFICER",
    color: "info",
    icon: <FaUserTie />,
    hint: "Username: officer.sushila",
  },
];

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useData();

  // Initialize all state with safe defaults so inputs are always controlled
  const [username, setUsername] = useState("2167");
  const [password, setPassword] = useState("Admin");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeDemo, setActiveDemo] = useState(0);
  const [authError, setAuthError] = useState("");

  const fillDemo = useCallback((account, idx) => {
    setUsername(account.username);
    setPassword(account.password);
    setActiveDemo(idx);
    setAuthError("");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");

    const trimmedUser = (username || "").trim();
    const trimmedPass = (password || "").trim();

    if (!trimmedUser || !trimmedPass) {
      setAuthError("Please enter your username/badge number and password.");
      return;
    }

    setLoading(true);
    try {
      await login({ username: trimmedUser, password: trimmedPass });
      showToast("Authentication successful! Welcome to Police Portal.", "success");
      navigate("/dashboard");
    } catch (error) {
      console.error("Authentication error:", error);
      const status = error.response?.status;
      let msg = "Invalid credentials. Please check your username and password.";
      if (error.code === "ECONNABORTED" || error.message?.toLowerCase().includes("timeout")) {
        msg = "Server spin-up timeout. Backend on Render free tier takes about 1 minute to wake up from cold start. Please wait a few seconds and try logging in again.";
      } else if (status === 403 || status === 401) {
        msg = "Incorrect username or password. Admin users login with their badge number (e.g. 2167). Constables use their buckle number in lowercase (e.g. bc-8890).";
      } else if (!error.response) {
        msg = "Backend server is waking up or unreachable. Render free tier backend takes ~1 minute on cold start. Please wait a moment and try again.";
      }
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-100"
      style={{ maxWidth: "490px" }}
    >
      <Card className="glass-card shadow-lg p-3 p-sm-4 border-0">
        <Card.Body>

          {/* Station Crest */}
          <div className="text-center mb-4">
            <div className="d-inline-flex bg-warning text-police-navy rounded-circle p-3 mb-2 shadow-sm badge-pulse">
              <FaShieldAlt style={{ fontSize: "2.8rem" }} />
            </div>
            <h4 className="fw-extrabold text-police-navy text-uppercase mb-1 tracking-wide">
              POLICE DEPARTMENT
            </h4>
            <div className="fw-semibold text-body-secondary small">
              Police Duty &amp; Attendance Management System
            </div>
            <div className="badge bg-police-navy text-white mt-2 px-3 py-1 rounded-pill">
              Spring Boot Secure RBAC Portal
            </div>
          </div>

          {/* Quick Demo Buttons */}
          <div className="mb-3">
            <div className="d-flex align-items-center gap-2 mb-2">
              <FaBolt className="text-warning" style={{ fontSize: "0.8rem" }} />
              <span className="small fw-bold text-muted text-uppercase" style={{ letterSpacing: "0.08em" }}>
                Quick Demo Login
              </span>
              <hr className="flex-grow-1 my-0" />
            </div>
            <div className="d-flex gap-2">
              {DEMO_ACCOUNTS.map((account, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => fillDemo(account, idx)}
                  className={`flex-fill border rounded-3 p-2 text-start ${
                    activeDemo === idx
                      ? "border-warning bg-warning bg-opacity-10 shadow-sm"
                      : "border-secondary border-opacity-25 bg-body"
                  }`}
                  style={{ outline: "none", cursor: "pointer" }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className={`rounded-circle d-flex align-items-center justify-content-center ${
                        account.color === "warning"
                          ? "bg-warning text-police-navy"
                          : "bg-info text-white"
                      }`}
                      style={{ width: "30px", height: "30px", fontSize: "0.85rem", flexShrink: 0 }}
                    >
                      {account.icon}
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold text-police-navy" style={{ fontSize: "0.82rem", lineHeight: "1.2" }}>
                        {account.label}
                      </div>
                      <div className="text-muted" style={{ fontSize: "0.68rem" }}>
                        {account.hint}
                      </div>
                    </div>
                    {activeDemo === idx && (
                      <Badge bg="warning" text="dark" style={{ fontSize: "0.58rem" }}>
                        Selected
                      </Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Render Backend Cold Start Disclaimer */}
          <Alert variant="warning" className="border-warning border-opacity-25 bg-warning bg-opacity-10 text-dark py-2 mb-3 rounded-3 small">
            <div className="d-flex gap-2 align-items-center">
              <span className="spinner-grow spinner-grow-sm text-warning flex-shrink-0" role="status" />
              <div>
                <strong>Render Live Server Notice:</strong> Backend is hosted on Render (Free Tier). If server was idle, initial API call takes ~1 minute to wake up from cold start. Please wait a moment.
              </div>
            </div>
          </Alert>

          {/* Login Hint */}
          <Alert variant="light" className="border py-2 mb-3 rounded-3 small">
            <div className="d-flex gap-2 align-items-start">
              <FaInfoCircle className="text-police-navy mt-1 flex-shrink-0" />
              <div>
                <strong>Login Rules:</strong><br />
                • <strong>Admin/Officer</strong> → use badge number (e.g.{" "}
                <code className="text-police-navy">2167</code>)<br />
                • <strong>Constable/Staff</strong> → use buckle number in lowercase (e.g.{" "}
                <code className="text-police-navy">bc-8890</code>) after admin resets password
              </div>
            </div>
          </Alert>

          {/* Loading Indicator for Backend Cold Start */}
          {loading && (
            <Alert variant="info" className="border-info border-opacity-25 bg-info bg-opacity-10 text-dark py-2 mb-3 rounded-3 small d-flex align-items-center gap-2">
              <span className="spinner-border spinner-border-sm text-info flex-shrink-0" role="status" />
              <div>
                <strong>Connecting to Render Backend...</strong> Server is waking up (takes up to 1 minute on cold start). Please wait...
              </div>
            </Alert>
          )}

          {/* Error Banner */}
          {authError && (
            <Alert variant="danger" className="rounded-3 border-0 py-2 mb-3 small" dismissible onClose={() => setAuthError("")}>
              {authError}
            </Alert>
          )}

          {/* Login Form */}
          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold text-muted">Username / Badge ID</Form.Label>
              <InputGroup>
                <InputGroup.Text className="bg-body text-muted border-end-0">
                  <FaUser />
                </InputGroup.Text>
                <Form.Control
                  id="login-username"
                  type="text"
                  placeholder="e.g. 2167 or bc-8890"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="border-start-0 ps-0 shadow-none"
                  autoComplete="username"
                  required
                />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold text-muted">Password</Form.Label>
              <InputGroup>
                <InputGroup.Text className="bg-body text-muted border-end-0">
                  <FaLock />
                </InputGroup.Text>
                <Form.Control
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-start-0 border-end-0 ps-0 shadow-none"
                  autoComplete="current-password"
                  required
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  className="border-start-0"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </Button>
              </InputGroup>
            </Form.Group>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <Form.Check
                type="checkbox"
                id="login-remember"
                label="Remember Me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="small text-muted"
              />
              <a
                href="#forgot"
                onClick={(e) => {
                  e.preventDefault();
                  showToast("Contact Station IT Admin (2167) to reset portal credentials.", "info");
                }}
                className="small text-police-navy fw-semibold text-decoration-none"
              >
                Forgot Password?
              </a>
            </div>

            <Button
              id="login-submit"
              type="submit"
              variant="warning"
              size="lg"
              disabled={loading}
              className="w-100 fw-bold shadow text-police-navy rounded-pill py-2 d-flex align-items-center justify-content-center gap-2"
            >
              <FaUserShield />
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                  Authenticating...
                </>
              ) : (
                "Access Station Portal"
              )}
            </Button>
          </Form>

          <div className="text-center mt-3 pt-2 border-top">
            <small className="text-muted" style={{ fontSize: "0.7rem" }}>
              Authorized Police Personnel Only · Connected to Live Spring Boot + PostgreSQL
            </small>
          </div>

        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default Login;
