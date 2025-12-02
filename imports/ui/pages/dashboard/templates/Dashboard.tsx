import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Breadcrumb, type IBreadcrumbItem } from "../../../components/molecules";
import { DashboardNav, type IDashboardNavItem } from "../../../components/organisms";

export interface IDashboardTemplateProps {
  /** Page title */
  title: string;
  /** Current path (for nav highlighting) */
  currentPath: string;
  /** Breadcrumb items */
  breadcrumbs?: IBreadcrumbItem[];
  /** Page content */
  children: React.ReactNode;
  /** Custom action buttons (top right) */
  actions?: React.ReactNode;
  /** User email (for nav display) */
  userEmail?: string;
  /** Logout handler */
  onLogout?: () => void;
}

const navItems: IDashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: "📊" },
  { label: "My Prompts", href: "/dashboard/prompts", icon: "📝" },
  { label: "Purchases", href: "/dashboard/purchases", icon: "🛒" },
];

/**
 * Dashboard layout template
 *
 * Provides consistent sidebar navigation and content area for dashboard pages.
 */
export const DashboardTemplate: React.FC<IDashboardTemplateProps> = ({
  title,
  currentPath,
  breadcrumbs,
  children,
  actions,
  userEmail,
  onLogout,
}) => (
  <div className="d-flex min-vh-100">
    {/* Sidebar */}
    <div
      className="bg-body-tertiary border-end flex-shrink-0"
      style={{ width: "250px" }}
    >
      <DashboardNav
        items={navItems}
        brand="Speedrun"
        currentPath={currentPath}
        userEmail={userEmail}
        onLogout={onLogout}
      />
    </div>

    {/* Main content */}
    <div className="flex-grow-1 bg-body-secondary">
      <Container fluid className="p-4">
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb items={breadcrumbs} />
        )}

        {/* Header */}
        <Row className="align-items-center mb-4">
          <Col>
            <h1 className="fw-bold mb-0">{title}</h1>
          </Col>
          {actions && (
            <Col xs="auto">
              {actions}
            </Col>
          )}
        </Row>

        {/* Page content */}
        {children}
      </Container>
    </div>
  </div>
);

