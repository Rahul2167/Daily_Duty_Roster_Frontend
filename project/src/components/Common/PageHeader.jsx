import React from "react";
import { Breadcrumb } from "react-bootstrap";
import { Link } from "react-router-dom";

const PageHeader = ({ title, subtitle, breadcrumbs = [], actions }) => {
  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-2 border-bottom">
      <div className="mb-2 mb-md-0">
        {breadcrumbs.length > 0 && (
          <Breadcrumb className="small mb-1">
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: "/dashboard" }}>
              HQ Dashboard
            </Breadcrumb.Item>
            {breadcrumbs.map((item, idx) => (
              <Breadcrumb.Item
                key={idx}
                active={idx === breadcrumbs.length - 1}
                linkAs={item.path ? Link : "span"}
                linkProps={item.path ? { to: item.path } : {}}
              >
                {item.label}
              </Breadcrumb.Item>
            ))}
          </Breadcrumb>
        )}
        <h3 className="fw-bold mb-1 text-police-navy d-flex align-items-center gap-2">
          {title}
        </h3>
        {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
};

export default PageHeader;
