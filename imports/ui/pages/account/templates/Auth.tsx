import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";

interface IProps {
  /** The auth form or user card to display */
  children: React.ReactNode;
  /** Brand name for header */
  brand: string;
}

/**
 * Auth page template
 *
 * Centered layout with gradient background for auth flows.
 */
export const AuthTemplate: React.FC<IProps> = ({ children, brand }) => (
  <div
    className="min-vh-100 d-flex flex-column"
    style={{
      background:
        "linear-gradient(135deg, var(--bs-primary) 0%, var(--bs-indigo) 100%)",
    }}
  >
    {/* Header */}
    <header className="py-4">
      <Container className="d-flex justify-content-between align-items-center">
        <Link to="/" className="text-white text-decoration-none">
          <span className="fw-bold fs-4">{brand}</span>
        </Link>
        <Link to="/prompts" className="text-white text-decoration-none">
          Browse Marketplace
        </Link>
      </Container>
    </header>

    {/* Main content */}
    <main className="flex-grow-1 d-flex align-items-center py-5">
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={8} lg={6} xl={5}>
            {children}
          </Col>
        </Row>
      </Container>
    </main>

    {/* Footer */}
    <footer className="py-4">
      <Container>
        <p className="text-center text-white-50 small mb-0">
          © {new Date().getFullYear()} {brand}. All rights reserved.
        </p>
      </Container>
    </footer>
  </div>
);

