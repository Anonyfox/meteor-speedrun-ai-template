import React from "react";
import { Badge, Button, Card, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

export interface IPromptCardProps {
  /** Prompt ID */
  id: string;
  /** Prompt title */
  title: string;
  /** Prompt description */
  description: string;
  /** Category */
  category: string;
  /** Price in cents (0 = free) */
  price: number;
  /** Publication status */
  status?: "draft" | "published" | "archived";
  /** Tags */
  tags?: string[];
  /** Whether to show edit/manage actions */
  showActions?: boolean;
  /** Edit handler (for dashboard) */
  onEdit?: () => void;
  /** Delete handler (for dashboard) */
  onDelete?: () => void;
  /** Link to detail page */
  detailHref?: string;
}

const categoryIcons: Record<string, string> = {
  coding: "💻",
  writing: "✍️",
  image: "🎨",
  chat: "💬",
  business: "📊",
  other: "📋",
};

const statusVariants: Record<string, string> = {
  draft: "secondary",
  published: "success",
  archived: "warning",
};

/**
 * Prompt card molecule
 *
 * Displays a single prompt in card format for listings.
 * Can show management actions when in dashboard context.
 */
export const PromptCard: React.FC<IPromptCardProps> = ({
  // id is kept in interface for keying in lists
  id: _id,
  title,
  description,
  category,
  price,
  status,
  tags = [],
  showActions = false,
  onEdit,
  onDelete,
  detailHref,
}) => {
  const icon = categoryIcons[category] || categoryIcons.other;
  const isFree = price === 0;

  return (
    <Card className="h-100 border-0 shadow-sm">
      <Card.Body className="d-flex flex-column p-4">
        {/* Header with icon and status */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div
            className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 rounded-3"
            style={{ width: "3rem", height: "3rem" }}
          >
            <span className="fs-4">{icon}</span>
          </div>
          <Stack direction="horizontal" gap={2}>
            {status && (
              <Badge bg={statusVariants[status] || "secondary"} className="text-capitalize">
                {status}
              </Badge>
            )}
            <Badge bg={isFree ? "success" : "primary"}>
              {isFree ? "Free" : `$${(price / 100).toFixed(2)}`}
            </Badge>
          </Stack>
        </div>

        {/* Title and description */}
        <Card.Title as="h5" className="fw-semibold mb-2">
          {title}
        </Card.Title>
        <Card.Text className="text-body-secondary flex-grow-1 mb-3">
          {description.length > 120
            ? `${description.substring(0, 120)}...`
            : description}
        </Card.Text>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mb-3">
            {tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                bg="light"
                text="dark"
                className="me-1 fw-normal"
              >
                {tag}
              </Badge>
            ))}
            {tags.length > 3 && (
              <Badge bg="light" text="muted" className="fw-normal">
                +{tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto">
          {showActions ? (
            <Stack direction="horizontal" gap={2}>
              <Button
                variant="outline-primary"
                size="sm"
                onClick={onEdit}
                className="flex-grow-1"
              >
                Edit
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={onDelete}
              >
                Delete
              </Button>
            </Stack>
          ) : detailHref ? (
            <Link
              to={detailHref}
              className="btn btn-outline-primary btn-sm w-100"
            >
              View Details
            </Link>
          ) : null}
        </div>
      </Card.Body>
    </Card>
  );
};

