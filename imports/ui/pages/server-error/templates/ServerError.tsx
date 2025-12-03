import React from "react";
import { Col, Container, Row, Stack } from "react-bootstrap";

interface ILink {
  label: string;
  href: string;
}

interface IProps {
  /** Error code to display */
  code: number;
  /** Main heading */
  title: string;
  /** Description text */
  description: string;
  /** Suggested links for navigation */
  links: ILink[];
  /** Brand name for header/footer */
  brand: string;
}

/**
 * Server Error template
 *
 * Pure presentational component for server error pages.
 * Designed to be rendered WITHOUT React Router (for use in error boundaries).
 * Uses plain <a> tags instead of <Link> for SSR error fallback.
 */
export const ServerErrorTemplate: React.FC<IProps> = ({
  code,
  title,
  description,
  links,
  brand,
}) => (
  <div className="min-vh-100 d-flex flex-column bg-body-secondary">
    {/* Simple header */}
    <header className="py-3 border-bottom bg-body">
      <Container>
        <a href="/" className="text-decoration-none fw-bold fs-5 text-body">
          {brand}
        </a>
      </Container>
    </header>

    {/* Main content */}
    <main className="flex-grow-1 d-flex align-items-center">
      <Container>
        <Row className="justify-content-center text-center">
          <Col lg={6} xl={5}>
            {/* Error code */}
            <div
              className="display-1 fw-bold text-danger opacity-50 mb-3"
              style={{ fontSize: "8rem", lineHeight: 1 }}
            >
              {code}
            </div>

            {/* Title */}
            <h1 className="h2 fw-bold text-body-emphasis mb-3">{title}</h1>

            {/* Description */}
            <p className="text-body-secondary mb-4 px-lg-4">{description}</p>

            {/* Navigation links - using <a> for SSR fallback */}
            <Stack
              direction="horizontal"
              gap={3}
              className="justify-content-center flex-wrap"
            >
              {links.map((link, index) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`btn btn-lg ${index === 0 ? "btn-primary" : "btn-outline-secondary"}`}
                >
                  {link.label}
                </a>
              ))}
            </Stack>
          </Col>
        </Row>
      </Container>
    </main>

    {/* Simple footer */}
    <footer className="py-3 border-top bg-body">
      <Container>
        <p className="text-body-secondary text-center mb-0 small">
          © {new Date().getFullYear()} {brand}
        </p>
      </Container>
    </footer>
  </div>
);

