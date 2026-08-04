import React, { useState, useEffect } from "react";
import { Navbar as BSNavbar, Container, Dropdown, Form, InputGroup, Button } from "react-bootstrap";
import {
  FaBars,
  FaSearch,
  FaSun,
  FaMoon,
  FaUserShield,
  FaCog,
  FaSignOutAlt,
  FaShieldAlt,
  FaIndent,
  FaOutdent,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useData } from "../context/DataContext";
import { Link, useNavigate } from "react-router-dom";

const Navbar = ({ toggleSidebar, collapsed, toggleMobile }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const { stationInfo } = useData();
  const navigate = useNavigate();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentTime.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const formattedTime = currentTime.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/employees?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <BSNavbar className="top-navbar bg-body border-bottom py-2 px-3 px-lg-4" expand="lg">
      <Container fluid className="px-0 d-flex align-items-center justify-content-between">
        {/* Left Side: Sidebar Toggle & Station Info */}
        <div className="d-flex align-items-center gap-3">
          <Button
            variant="light"
            className="btn-icon d-none d-lg-flex align-items-center justify-content-center p-2 rounded-3 border"
            onClick={toggleSidebar}
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? <FaOutdent className="text-police-navy fs-5" /> : <FaIndent className="text-police-navy fs-5" />}
          </Button>
          <Button
            variant="light"
            className="btn-icon d-lg-none p-2 rounded-3 border"
            onClick={toggleMobile}
          >
            <FaBars className="text-police-navy fs-5" />
          </Button>

          <div className="d-none d-md-block">
            <h6 className="fw-bold mb-0 text-police-navy text-truncate" style={{ maxWidth: "280px" }}>
              {stationInfo.name || "Central Police Station"}
            </h6>
            <small className="text-muted d-block" style={{ fontSize: "0.75rem" }}>
              {stationInfo.precinct || "Zone 1 Precinct HQ"}
            </small>
          </div>
        </div>

        {/* Center: Search Bar */}
        <Form onSubmit={handleSearchSubmit} className="d-none d-lg-block mx-3 flex-grow-1" style={{ maxWidth: "360px" }}>
          <InputGroup>
            <InputGroup.Text className="bg-body-secondary border-end-0 text-muted">
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="search"
              placeholder="Search officer, buckle no, duty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-body-secondary border-start-0 shadow-none"
            />
          </InputGroup>
        </Form>

        {/* Right Side: Clock, Theme, Notifications & User Profile */}
        <div className="d-flex align-items-center gap-2 gap-md-3">
          {/* Live Clock & Date */}
          <div className="text-end d-none d-sm-block me-1 me-md-2">
            <div className="fw-bold text-police-navy" style={{ fontSize: "0.9rem", lineHeight: "1.1" }}>
              {formattedTime}
            </div>
            <small className="text-muted" style={{ fontSize: "0.72rem" }}>
              {formattedDate}
            </small>
          </div>

          {/* Dark/Light Mode Toggle */}
          <Button
            variant="light"
            className="p-2 rounded-circle border shadow-sm"
            onClick={toggleTheme}
            title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
          >
            {isDark ? <FaSun className="text-warning fs-5" /> : <FaMoon className="text-police-navy fs-5" />}
          </Button>

          {/* Admin Profile Dropdown */}
          <Dropdown align="end">
            <Dropdown.Toggle variant="light" className="p-1 rounded-pill border shadow-sm d-flex align-items-center gap-2 pe-3">
              <div
                className="rounded-circle bg-police-navy text-warning d-flex align-items-center justify-content-center border border-2 border-warning fw-bold"
                style={{ width: "34px", height: "34px", fontSize: "0.85rem" }}
              >
                <FaUserShield />
              </div>
              <div className="text-start d-none d-xl-block">
                <div className="fw-bold text-police-navy" style={{ fontSize: "0.82rem", lineHeight: "1.1" }}>
                  {user?.name || "IPS Rajesh Sharma"}
                </div>
                <small className="text-muted" style={{ fontSize: "0.7rem" }}>
                  {user?.rank || "SHO"}
                </small>
              </div>
            </Dropdown.Toggle>

            <Dropdown.Menu className="shadow-lg border-0 rounded-3 p-2" style={{ minWidth: "200px" }}>
              <div className="px-3 py-2 border-bottom mb-1">
                <div className="fw-bold text-police-navy">{user?.name}</div>
                <div className="small text-muted">{user?.email}</div>
                <span className="badge bg-warning text-dark mt-1">{user?.role || "ADMIN"}</span>
              </div>
              <Dropdown.Item as={Link} to="/profile" className="rounded-2 py-2">
                <FaUserShield className="me-2 text-police-navy" /> Officer Profile
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/settings" className="rounded-2 py-2">
                <FaCog className="me-2 text-police-navy" /> System Settings
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={logout} className="rounded-2 py-2 text-danger">
                <FaSignOutAlt className="me-2" /> Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
