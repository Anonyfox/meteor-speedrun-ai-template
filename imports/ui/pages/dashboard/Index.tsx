import { Accounts } from "meteor/accounts-base";
import React from "react";
import { Helmet } from "react-helmet-async";
import { Alert, Card, Col, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth, usePrompts } from "../../hooks";
import { DashboardTemplate } from "./templates/Dashboard";

/**
 * Dashboard Overview Page
 *
 * Shows summary of user's prompts and purchases.
 */
export const DashboardPage: React.FC = () => {
  const { user, userId, loading: authLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { prompts } = usePrompts({ owned: true });
  const userEmail = user?.emails?.[0]?.address;

  // Not logged in - check userId (available on server via FastRender)
  if (!userId && !authLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body-secondary">
        <Alert variant="warning" className="text-center">
          <p className="fw-medium mb-2">Please log in to access the dashboard</p>
          <Link to="/account" className="btn btn-primary">
            Go to Login
          </Link>
        </Alert>
      </div>
    );
  }

  // Stats
  const stats = {
    total: prompts.length,
    published: prompts.filter((p) => p.status === "published").length,
    drafts: prompts.filter((p) => p.status === "draft").length,
    archived: prompts.filter((p) => p.status === "archived").length,
  };

  const handleLogout = () => {
    Accounts.logout(() => navigate("/"));
  };

  return (
    <>
      <Helmet>
        <title>Dashboard | Speedrun</title>
      </Helmet>

      <DashboardTemplate
        title="Dashboard"
        currentPath={location.pathname}
        userEmail={userEmail}
        onLogout={handleLogout}
        actions={
          <Link to="/dashboard/prompts/new" className="btn btn-primary">
            + New Prompt
          </Link>
        }
      >
        {/* Stats cards */}
        <Row className="g-4 mb-4">
          <Col sm={6} lg={3}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="fs-1 fw-bold text-primary">{stats.total}</div>
                <div className="text-body-secondary">Total Prompts</div>
              </Card.Body>
            </Card>
          </Col>
          <Col sm={6} lg={3}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="fs-1 fw-bold text-success">{stats.published}</div>
                <div className="text-body-secondary">Published</div>
              </Card.Body>
            </Card>
          </Col>
          <Col sm={6} lg={3}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="fs-1 fw-bold text-secondary">{stats.drafts}</div>
                <div className="text-body-secondary">Drafts</div>
              </Card.Body>
            </Card>
          </Col>
          <Col sm={6} lg={3}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="fs-1 fw-bold text-warning">{stats.archived}</div>
                <div className="text-body-secondary">Archived</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Quick actions */}
        <Row className="g-4">
          <Col md={6}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <h5 className="fw-bold mb-3">📝 My Prompts</h5>
                <p className="text-body-secondary mb-3">
                  Manage your prompts, edit details, and change publication status.
                </p>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => navigate("/dashboard/prompts")}
                >
                  View All Prompts
                </button>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <h5 className="fw-bold mb-3">🛒 Purchases</h5>
                <p className="text-body-secondary mb-3">
                  View prompts you've purchased and access their full content.
                </p>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => navigate("/dashboard/purchases")}
                >
                  View Purchases
                </button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </DashboardTemplate>
    </>
  );
};
