import React from "react";
import { Alert, Badge, Col, Form, Row, Spinner, Stack } from "react-bootstrap";
import { PromptCard, type IPromptCardProps } from "../../../components/molecules";

export type StatusFilter = "all" | "draft" | "published" | "archived";

export interface IPromptsListTemplateProps {
  /** Prompts to display */
  prompts: IPromptCardProps[];
  /** Whether data is loading */
  isLoading: boolean;
  /** Total count (before filtering) */
  totalCount: number;
  /** Current search term */
  searchTerm: string;
  /** Search change handler */
  onSearchChange: (term: string) => void;
  /** Current status filter */
  statusFilter: StatusFilter;
  /** Status filter change handler */
  onStatusChange: (status: StatusFilter) => void;
  /** Edit handler */
  onEdit: (id: string) => void;
  /** Delete handler */
  onDelete: (id: string) => void;
}

/**
 * Prompts list template
 *
 * Displays filtered list of prompts with search and status filtering.
 */
export const PromptsListTemplate: React.FC<IPromptsListTemplateProps> = ({
  prompts,
  isLoading,
  totalCount,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  onEdit,
  onDelete,
}) => (
  <div>
    {/* Filters */}
    <Row className="mb-4 g-3">
      <Col md={6} lg={4}>
        <Form.Control
          type="search"
          placeholder="Search prompts..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </Col>
      <Col md={4} lg={3}>
        <Form.Select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </Form.Select>
      </Col>
      <Col xs="auto" className="ms-auto">
        <Stack direction="horizontal" gap={2}>
          <Badge bg="secondary" className="py-2 px-3">
            {prompts.length} of {totalCount}
          </Badge>
        </Stack>
      </Col>
    </Row>

    {/* Loading state */}
    {isLoading && (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-body-secondary mt-2">Loading prompts...</p>
      </div>
    )}

    {/* Empty state */}
    {!isLoading && prompts.length === 0 && (
      <Alert variant="info" className="text-center">
        {totalCount === 0 ? (
          <>
            <p className="mb-0 fw-medium">No prompts yet</p>
            <p className="mb-0 text-body-secondary">
              Create your first prompt to get started!
            </p>
          </>
        ) : (
          <>
            <p className="mb-0 fw-medium">No matching prompts</p>
            <p className="mb-0 text-body-secondary">
              Try adjusting your filters
            </p>
          </>
        )}
      </Alert>
    )}

    {/* Prompts grid */}
    {!isLoading && prompts.length > 0 && (
      <Row className="g-4">
        {prompts.map((prompt) => (
          <Col key={prompt.id} sm={6} lg={4} xl={3}>
            <PromptCard
              {...prompt}
              showActions
              onEdit={() => onEdit(prompt.id)}
              onDelete={() => onDelete(prompt.id)}
            />
          </Col>
        ))}
      </Row>
    )}
  </div>
);

