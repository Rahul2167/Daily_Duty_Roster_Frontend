import React, { useState } from "react";
import { Row, Col, Card, Button, Form, Tab, Nav } from "react-bootstrap";
import { FaUserShield, FaKey, FaPhoneAlt, FaSave, FaLock } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import { motion } from "framer-motion";

const Profile = () => {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useData();

  const [profileData, setProfileData] = useState({
    name: user?.name || "IPS Rajesh Sharma",
    rank: user?.rank || "Senior Inspector (SHO)",
    email: user?.email || "sho.central@police.gov.in",
    mobile: "+91 98201 12345",
    station: user?.station || "Central Police Station - Zone 1",
    emergencyContact: "Sunita Sharma (+91 98201 99999)",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    updateUserProfile(profileData);
    showToast("Profile details updated successfully!", "success");
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast("New passwords do not match!", "danger");
      return;
    }
    showToast("Security password updated successfully!", "success");
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Officer Station Profile"
        subtitle="Manage official credential preferences, contact emergency records, and portal security."
        breadcrumbs={[{ label: "Profile" }]}
      />

      <Row className="g-4">
        <Col xs={12} lg={4}>
          <Card className="card-custom border-0 shadow-sm text-center p-4">
            <div
              className="rounded-circle bg-police-navy text-warning border border-4 border-warning shadow d-flex align-items-center justify-content-center mx-auto mb-3"
              style={{ width: "110px", height: "110px", fontSize: "2.8rem" }}
            >
              <FaUserShield />
            </div>
            <h4 className="fw-bold text-police-navy mb-1">{user?.name}</h4>
            <div className="fw-semibold text-muted mb-2">{user?.rank}</div>
            <div className="badge bg-warning text-dark px-3 py-2 rounded-pill mb-3">
              Badge: {user?.buckleNumber || "BC-4092"}
            </div>
            <div className="small text-muted">{user?.station}</div>
          </Card>
        </Col>

        <Col xs={12} lg={8}>
          <Tab.Container defaultActiveKey="details">
            <Card className="card-custom border-0 shadow-sm">
              <Card.Header className="bg-body border-bottom p-3">
                <Nav variant="pills" className="gap-2">
                  <Nav.Item>
                    <Nav.Link eventKey="details" className="rounded-pill fw-semibold">
                      <FaUserShield className="me-2" /> Personal & Station Info
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="password" className="rounded-pill fw-semibold">
                      <FaKey className="me-2" /> Change Password
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Header>

              <Card.Body className="p-4">
                <Tab.Content>
                  <Tab.Pane eventKey="details">
                    <Form onSubmit={handleProfileSubmit}>
                      <Row className="g-3">
                        <Col xs={12} sm={6}>
                          <Form.Group>
                            <Form.Label className="small fw-bold text-muted">Officer Full Name</Form.Label>
                            <Form.Control
                              type="text"
                              value={profileData.name}
                              onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            />
                          </Form.Group>
                        </Col>

                        <Col xs={12} sm={6}>
                          <Form.Group>
                            <Form.Label className="small fw-bold text-muted">Rank / Designation</Form.Label>
                            <Form.Control
                              type="text"
                              value={profileData.rank}
                              onChange={(e) => setProfileData({ ...profileData, rank: e.target.value })}
                            />
                          </Form.Group>
                        </Col>

                        <Col xs={12} sm={6}>
                          <Form.Group>
                            <Form.Label className="small fw-bold text-muted">Official Email ID</Form.Label>
                            <Form.Control
                              type="email"
                              value={profileData.email}
                              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                            />
                          </Form.Group>
                        </Col>

                        <Col xs={12} sm={6}>
                          <Form.Group>
                            <Form.Label className="small fw-bold text-muted">Mobile Number</Form.Label>
                            <Form.Control
                              type="text"
                              value={profileData.mobile}
                              onChange={(e) => setProfileData({ ...profileData, mobile: e.target.value })}
                            />
                          </Form.Group>
                        </Col>

                        <Col xs={12}>
                          <Form.Group>
                            <Form.Label className="small fw-bold text-muted">Emergency Contact Info</Form.Label>
                            <Form.Control
                              type="text"
                              value={profileData.emergencyContact}
                              onChange={(e) => setProfileData({ ...profileData, emergencyContact: e.target.value })}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <div className="mt-4">
                        <Button type="submit" variant="warning" className="rounded-pill px-4 fw-bold text-police-navy">
                          <FaSave /> Update Profile Details
                        </Button>
                      </div>
                    </Form>
                  </Tab.Pane>

                  <Tab.Pane eventKey="password">
                    <Form onSubmit={handlePasswordSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">Current Password</Form.Label>
                        <Form.Control
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">New Password</Form.Label>
                        <Form.Control
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">Confirm New Password</Form.Label>
                        <Form.Control
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          required
                        />
                      </Form.Group>

                      <Button type="submit" variant="danger" className="rounded-pill px-4 fw-bold">
                        <FaLock /> Change Security Password
                      </Button>
                    </Form>
                  </Tab.Pane>
                </Tab.Content>
              </Card.Body>
            </Card>
          </Tab.Container>
        </Col>
      </Row>
    </motion.div>
  );
};

export default Profile;
