import React from "react";
import { Col, Container, Nav, Row, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

export interface IFooterLink {
  label: string;
  href: string;
}

export interface IFooterColumn {
  title: string;
  links: IFooterLink[];
}

interface IProps {
  /** Brand name */
  brand: string;
  /** Brand tagline */
  tagline: string;
  /** Link columns */
  columns: IFooterColumn[];
  /** Copyright text */
  copyright: string;
  /** Legal links (Privacy, Terms, etc.) */
  legalLinks?: IFooterLink[];
}

/**
 * Footer molecule
 *
 * Multi-column footer with brand, link columns, and copyright.
 */
export const Footer: React.FC<IProps> = ({
  brand,
  tagline,
  columns,
  copyright,
  legalLinks = [],
}) => (
  <footer className="bg-body-tertiary border-top">
    <Container className="py-5">
      <Row className="g-4">
        {/* Brand column */}
        <Col lg={4} className="mb-3">
          <h5 className="fw-bold mb-2">{brand}</h5>
          <p className="text-body-secondary mb-0">{tagline}</p>
        </Col>

        {/* Link columns */}
        {columns.map((column) => (
          <Col key={column.title} xs={6} md={4} lg={2}>
            <h6 className="fw-semibold text-body-emphasis mb-3">
              {column.title}
            </h6>
            <Nav className="flex-column">
              {column.links.map((link) => (
                <Nav.Link
                  key={link.href + link.label}
                  as={Link}
                  to={link.href}
                  className="px-0 py-1 text-body-secondary"
                >
                  {link.label}
                </Nav.Link>
              ))}
            </Nav>
          </Col>
        ))}
      </Row>

      {/* Copyright bar */}
      <Stack
        direction="horizontal"
        className="pt-4 mt-4 border-top justify-content-between flex-wrap gap-2"
      >
        <small className="text-body-secondary">{copyright}</small>
        {legalLinks.length > 0 && (
          <Stack direction="horizontal" gap={3}>
            {legalLinks.map((link) => (
              <Link
                key={link.href + link.label}
                to={link.href}
                className="text-body-secondary text-decoration-none"
              >
                <small>{link.label}</small>
              </Link>
            ))}
          </Stack>
        )}
      </Stack>
    </Container>
  </footer>
);
