import React from "react";
import { Card } from "react-bootstrap";

interface IProps {
  /** Testimonial quote text */
  quote: string;
  /** Author name */
  author: string;
  /** Author role/title */
  role: string;
  /** Author company */
  company: string;
}

/**
 * Testimonial card molecule
 *
 * Displays a customer testimonial with quote and attribution.
 */
export const TestimonialCard: React.FC<IProps> = ({
  quote,
  author,
  role,
  company,
}) => (
  <Card className="h-100 border-0 bg-body-tertiary">
    <Card.Body className="p-4">
      <div className="mb-3 text-primary fs-2">"</div>
      <Card.Text className="fs-5 mb-4 fst-italic text-body-secondary">
        {quote}
      </Card.Text>
      <div>
        <div className="fw-semibold text-body-emphasis">{author}</div>
        <small className="text-body-secondary">
          {role}, {company}
        </small>
      </div>
    </Card.Body>
  </Card>
);
