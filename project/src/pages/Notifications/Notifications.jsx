import React, { useState } from "react";
import { Card, Button, Badge, Form } from "react-bootstrap";
import { FaBell, FaCheckDouble, FaShieldAlt, FaCalendarAlt, FaFileAlt, FaExclamationTriangle, FaFlag } from "react-icons/fa";
import { useData } from "../../context/DataContext";
import PageHeader from "../../components/Common/PageHeader";
import { motion } from "framer-motion";

const Notifications = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useData();
  const [filter, setFilter] = useState("ALL");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === "UNREAD") return !n.read;
    if (filter !== "ALL" && n.type !== filter) return false;
    return true;
  });

  const getIcon = (type) => {
    switch (type) {
      case "duty":
        return <FaCalendarAlt className="text-primary" />;
      case "leave":
        return <FaFileAlt className="text-warning" />;
      case "attendance":
        return <FaExclamationTriangle className="text-danger" />;
      case "holiday":
        return <FaFlag className="text-info" />;
      default:
        return <FaShieldAlt className="text-police-navy" />;
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Station Alerts & Dispatch Announcements"
        subtitle="Real-time broadcast alerts, duty roster assignments, and operational notifications."
        breadcrumbs={[{ label: "Notifications" }]}
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline-primary"
              className="rounded-pill d-flex align-items-center gap-2"
              onClick={markAllNotificationsAsRead}
            >
              <FaCheckDouble /> Mark All as Read ({unreadCount})
            </Button>
          )
        }
      />

      {/* Filter Options */}
      <Card className="card-custom mb-4 border-0 shadow-sm">
        <Card.Body className="p-3">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-muted">Filter Type:</span>
              <Form.Select
                size="sm"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{ width: "200px" }}
                className="rounded-3"
              >
                <option value="ALL">All Alerts</option>
                <option value="UNREAD">Unread Only</option>
                <option value="announcement">Announcements</option>
                <option value="duty">Duty Updates</option>
                <option value="leave">Leave Alerts</option>
                <option value="attendance">Attendance Warnings</option>
              </Form.Select>
            </div>
            <span className="small text-muted">
              Unread Alerts: <strong className="text-danger">{unreadCount}</strong>
            </span>
          </div>
        </Card.Body>
      </Card>

      {/* Notifications List */}
      <Card className="card-custom border-0 shadow-sm">
        <Card.Body className="p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center p-5 text-muted">No notifications matching your filter.</div>
          ) : (
            filtered.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`p-3 mb-2 rounded-3 border transition-all cursor-pointer d-flex align-items-start gap-3 ${
                  !notif.read ? "bg-primary-subtle border-primary-subtle" : "bg-body-tertiary"
                }`}
                style={{ cursor: "pointer" }}
              >
                <div
                  className="stat-icon-wrapper bg-body border shadow-sm p-2 rounded-circle"
                  style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}
                >
                  {getIcon(notif.type)}
                </div>

                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <h6 className="fw-bold text-police-navy mb-0">{notif.title}</h6>
                    <small className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {notif.time}
                    </small>
                  </div>
                  <p className="small text-muted mb-0">{notif.message}</p>
                </div>

                {!notif.read && (
                  <Badge bg="danger" pill style={{ fontSize: "0.65rem" }}>
                    NEW
                  </Badge>
                )}
              </div>
            ))
          )}
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default Notifications;
