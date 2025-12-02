import React from "react";
import { Col, Container, Row, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

export interface IHeroCTA {
  label: string;
  href: string;
  variant: "primary" | "outline-primary" | "secondary" | "outline-secondary";
}

interface IProps {
  /** Main headline */
  headline: string;
  /** Supporting subheadline */
  subheadline: string;
  /** Call-to-action buttons */
  ctas: IHeroCTA[];
  /** Optional badge/eyebrow text above headline */
  badge?: string;
}

/**
 * Hero section molecule
 *
 * Full-width hero with headline, subheadline, and CTA buttons.
 * Centered layout with generous vertical padding.
 */
export const Hero: React.FC<IProps> = ({
  headline,
  subheadline,
  ctas,
  badge,
}) => (
  <div className="bg-body-secondary">
    <Container className="py-5">
      <Row className="justify-content-center text-center py-5">
        <Col lg={8} xl={7}>
          {badge && (
            <span className="badge bg-primary bg-opacity-10 text-primary fs-6 fw-semibold mb-3 px-3 py-2 rounded-pill">
              {badge}
            </span>
          )}

          <h1 className="display-3 fw-bold text-body-emphasis mb-3">
            {headline}
          </h1>

          <p className="lead text-body-secondary mb-4 px-lg-5">{subheadline}</p>

          <Stack
            direction="horizontal"
            gap={3}
            className="justify-content-center flex-wrap"
          >
            {ctas.map((cta) => (
              <Link
                key={cta.href}
                to={cta.href}
                className={`btn btn-${cta.variant} btn-lg px-4`}
              >
                {cta.label}
              </Link>
            ))}
          </Stack>
        </Col>
      </Row>
    </Container>
  </div>
);
