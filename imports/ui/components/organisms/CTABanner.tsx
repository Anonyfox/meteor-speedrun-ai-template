import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";

interface IProps {
  /** Main heading */
  headline: string;
  /** Supporting text */
  description: string;
  /** Primary CTA button label */
  ctaLabel: string;
  /** Primary CTA button href */
  ctaHref: string;
}

/**
 * Call-to-action banner molecule
 *
 * Full-width CTA section with headline, description, and button.
 * Typically placed before the footer.
 */
export const CTABanner: React.FC<IProps> = ({
  headline,
  description,
  ctaLabel,
  ctaHref,
}) => (
  <div className="bg-primary text-white">
    <Container className="py-5">
      <Row className="align-items-center justify-content-between g-4">
        <Col lg={8}>
          <h2 className="fw-bold mb-2">{headline}</h2>
          <p className="mb-0 opacity-75">{description}</p>
        </Col>
        <Col lg="auto">
          <Link
            to={ctaHref}
            className="btn btn-light btn-lg fw-semibold"
          >
            {ctaLabel}
          </Link>
        </Col>
      </Row>
    </Container>
  </div>
);
