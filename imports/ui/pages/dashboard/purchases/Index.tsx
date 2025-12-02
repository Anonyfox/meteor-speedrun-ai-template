import { Accounts } from "meteor/accounts-base";
import React from "react";
import { Helmet } from "react-helmet-async";
import { Alert, Card, Col, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFind, useSubscribe } from "meteor/react-meteor-data/suspense";
import { useAuth } from "../../../hooks";
import { DashboardTemplate } from "../templates/Dashboard";
import { PurchasesCollection, type IPurchase } from "../../../../api/purchases";
import { PromptsCollection } from "../../../../api/prompts";

/**
 * Dashboard Purchases Page
 *
 * Lists prompts the user has purchased.
 */
export const DashboardPurchasesPage: React.FC = () => {
  const { user, userId, loading: authLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const userEmail = user?.emails?.[0]?.address;

  // SSR-safe hooks from suspense module
  useSubscribe("purchases.owned");
  const purchases = useFind(PurchasesCollection, [
    {},
    { sort: { purchasedAt: -1 } },
  ]);

  const handleLogout = () => {
    Accounts.logout(() => navigate("/"));
  };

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

  return (
    <>
      <Helmet>
        <title>My Purchases | Dashboard</title>
      </Helmet>

      <DashboardTemplate
        title="My Purchases"
        currentPath={location.pathname}
        userEmail={userEmail}
        onLogout={handleLogout}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Purchases", active: true },
        ]}
      >
        {purchases.length === 0 ? (
          <Alert variant="info" className="text-center">
            <p className="mb-0 fw-medium">No purchases yet</p>
            <p className="mb-0 text-body-secondary">
              Browse the marketplace to find prompts!
            </p>
            <Link to="/prompts" className="btn btn-primary mt-3">
              Browse Prompts
            </Link>
          </Alert>
        ) : (
          <Row className="g-4">
            {purchases.map((purchase) => (
              <Col key={purchase._id} sm={6} lg={4}>
                <PurchaseCard purchase={purchase} />
              </Col>
            ))}
          </Row>
        )}
      </DashboardTemplate>
    </>
  );
};

/**
 * Purchase card component
 */
const PurchaseCard: React.FC<{ purchase: IPurchase }> = ({ purchase }) => {
  // Get prompt details (may be in cache from other subscriptions)
  const prompt = PromptsCollection.findOne(purchase.promptId);

  return (
    <Card className="h-100 border-0 shadow-sm">
      <Card.Body className="p-4">
        <h5 className="fw-semibold mb-2">
          {prompt?.title || "Loading..."}
        </h5>
        <p className="text-body-secondary small mb-3">
          Purchased {new Date(purchase.purchasedAt).toLocaleDateString()}
        </p>
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-muted">
            {purchase.amount === 0
              ? "Free"
              : `$${(purchase.amount / 100).toFixed(2)}`}
          </span>
          <Link
            to={`/prompts/${purchase.promptId}`}
            className="btn btn-outline-primary btn-sm"
          >
            View Prompt
          </Link>
        </div>
      </Card.Body>
    </Card>
  );
};

