import React from "react";
import { Card } from "react-bootstrap";

interface IProps {
  /** Emoji or icon character */
  icon: string;
  /** Feature title */
  title: string;
  /** Feature description */
  description: string;
}

/**
 * Feature card molecule
 *
 * Displays a single feature with icon, title, and description.
 * Designed to be used in a grid layout.
 */
export const FeatureCard: React.FC<IProps> = ({ icon, title, description }) => (
  <Card className="h-100 border-0 shadow-sm">
    <Card.Body className="p-4">
      <div
        className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 rounded-3 mb-3"
        style={{ width: "3rem", height: "3rem" }}
      >
        <span className="fs-4">{icon}</span>
      </div>
      <Card.Title as="h5" className="fw-semibold mb-2">
        {title}
      </Card.Title>
      <Card.Text className="text-body-secondary mb-0">{description}</Card.Text>
    </Card.Body>
  </Card>
);
