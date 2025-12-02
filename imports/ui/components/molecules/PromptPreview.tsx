import React from "react";
import { Badge, Card } from "react-bootstrap";
import { Link } from "react-router-dom";

interface IProps {
  /** Prompt ID for linking */
  id: string;
  /** Prompt title */
  title: string;
  /** Brief description */
  description: string;
  /** Category label */
  category: string;
  /** Price in cents (0 = free) */
  price: number;
}

/**
 * Prompt preview card molecule
 *
 * Compact card for displaying prompts in listings.
 * Links to full prompt detail page.
 */
export const PromptPreview: React.FC<IProps> = ({
  id,
  title,
  description,
  category,
  price,
}) => (
  <Card className="h-100 border-0 shadow-sm hover-lift">
    <Card.Body className="d-flex flex-column">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <Badge bg="secondary" className="text-uppercase small">
          {category}
        </Badge>
        <span className="fw-bold text-primary">
          {price === 0 ? "Free" : `$${(price / 100).toFixed(2)}`}
        </span>
      </div>
      <Card.Title className="h6 fw-bold mb-2">{title}</Card.Title>
      <Card.Text className="text-body-secondary small flex-grow-1 mb-3">
        {description.length > 100
          ? `${description.substring(0, 100)}...`
          : description}
      </Card.Text>
      <Link
        to={`/prompts/${id}`}
        className="btn btn-outline-primary btn-sm mt-auto"
      >
        View Prompt
      </Link>
    </Card.Body>
  </Card>
);

