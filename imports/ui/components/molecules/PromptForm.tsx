import React from "react";
import { Alert, Button, Card, Col, Form, Row, Spinner, Stack } from "react-bootstrap";

export type PromptCategory =
  | "coding"
  | "writing"
  | "image"
  | "chat"
  | "business"
  | "other";

export interface IPromptFormData {
  title: string;
  description: string;
  content: string;
  category: PromptCategory;
  tags: string[];
  price: number;
}

export interface IPromptFormProps {
  /** Form mode */
  mode: "create" | "edit";
  /** Initial values (for edit mode) */
  initialValues?: Partial<IPromptFormData>;
  /** Current form values */
  values: IPromptFormData;
  /** Value change handler */
  onChange: (field: keyof IPromptFormData, value: unknown) => void;
  /** Submit handler */
  onSubmit: (e: React.FormEvent) => void;
  /** Cancel handler */
  onCancel: () => void;
  /** Publish handler (for drafts) */
  onPublish?: () => void;
  /** Archive handler (for published) */
  onArchive?: () => void;
  /** Current status (for edit mode) */
  status?: "draft" | "published" | "archived";
  /** Whether form is submitting */
  isSubmitting?: boolean;
  /** Error message */
  error?: string;
}

const categories: { value: PromptCategory; label: string }[] = [
  { value: "coding", label: "💻 Coding" },
  { value: "writing", label: "✍️ Writing" },
  { value: "image", label: "🎨 Image Generation" },
  { value: "chat", label: "💬 Chat / Personas" },
  { value: "business", label: "📊 Business" },
  { value: "other", label: "📋 Other" },
];

/**
 * Prompt form molecule
 *
 * Form for creating/editing prompts. Pure component - all state managed by parent.
 */
export const PromptForm: React.FC<IPromptFormProps> = ({
  mode,
  values,
  onChange,
  onSubmit,
  onCancel,
  onPublish,
  onArchive,
  status,
  isSubmitting = false,
  error,
}) => {
  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tagsString = e.target.value;
    const tags = tagsString
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    onChange("tags", tags);
  };

  return (
    <Card className="border-0 shadow-sm">
      <Card.Body className="p-4">
        <h4 className="fw-bold mb-4">
          {mode === "create" ? "Create New Prompt" : "Edit Prompt"}
        </h4>

        {error && (
          <Alert variant="danger" className="mb-4">
            {error}
          </Alert>
        )}

        <Form onSubmit={onSubmit}>
          <Row className="g-4">
            {/* Title */}
            <Col xs={12}>
              <Form.Group controlId="prompt-title">
                <Form.Label className="fw-medium">Title</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g., Senior Code Reviewer"
                  value={values.title}
                  onChange={(e) => onChange("title", e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </Form.Group>
            </Col>

            {/* Category and Price */}
            <Col md={6}>
              <Form.Group controlId="prompt-category">
                <Form.Label className="fw-medium">Category</Form.Label>
                <Form.Select
                  value={values.category}
                  onChange={(e) => onChange("category", e.target.value)}
                  disabled={isSubmitting}
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="prompt-price">
                <Form.Label className="fw-medium">Price (USD)</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={(values.price / 100).toFixed(2)}
                  onChange={(e) =>
                    onChange("price", Math.round(parseFloat(e.target.value || "0") * 100))
                  }
                  disabled={isSubmitting}
                />
                <Form.Text className="text-body-secondary">
                  Set to 0 for free prompts
                </Form.Text>
              </Form.Group>
            </Col>

            {/* Tags */}
            <Col xs={12}>
              <Form.Group controlId="prompt-tags">
                <Form.Label className="fw-medium">Tags</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g., code-review, debugging, best-practices"
                  value={values.tags.join(", ")}
                  onChange={handleTagsChange}
                  disabled={isSubmitting}
                />
                <Form.Text className="text-body-secondary">
                  Comma-separated, helps with discovery
                </Form.Text>
              </Form.Group>
            </Col>

            {/* Description */}
            <Col xs={12}>
              <Form.Group controlId="prompt-description">
                <Form.Label className="fw-medium">Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="What does this prompt do? Who is it for?"
                  value={values.description}
                  onChange={(e) => onChange("description", e.target.value)}
                  required
                  disabled={isSubmitting}
                />
                <Form.Text className="text-body-secondary">
                  Public teaser shown in listings
                </Form.Text>
              </Form.Group>
            </Col>

            {/* Content (the actual prompt) */}
            <Col xs={12}>
              <Form.Group controlId="prompt-content">
                <Form.Label className="fw-medium">Prompt Content</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={10}
                  placeholder="Enter the full prompt text..."
                  value={values.content}
                  onChange={(e) => onChange("content", e.target.value)}
                  required
                  disabled={isSubmitting}
                  className="font-monospace"
                />
                <Form.Text className="text-body-secondary">
                  The actual prompt. Only visible after purchase (or free).
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

          {/* Actions */}
          <Stack
            direction="horizontal"
            gap={2}
            className="mt-4 flex-wrap justify-content-between"
          >
            <Stack direction="horizontal" gap={2}>
              <Button
                variant="primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Saving...
                  </>
                ) : mode === "create" ? (
                  "Create Draft"
                ) : (
                  "Save Changes"
                )}
              </Button>
              <Button
                variant="outline-secondary"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </Stack>

            {/* Status actions (edit mode only) */}
            {mode === "edit" && (
              <Stack direction="horizontal" gap={2}>
                {status === "draft" && onPublish && (
                  <Button
                    variant="success"
                    onClick={onPublish}
                    disabled={isSubmitting}
                  >
                    Publish
                  </Button>
                )}
                {status === "published" && onArchive && (
                  <Button
                    variant="warning"
                    onClick={onArchive}
                    disabled={isSubmitting}
                  >
                    Archive
                  </Button>
                )}
              </Stack>
            )}
          </Stack>
        </Form>
      </Card.Body>
    </Card>
  );
};

