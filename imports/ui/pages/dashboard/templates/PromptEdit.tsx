import React from "react";
import { Alert, Col, Row, Spinner } from "react-bootstrap";
import {
  PromptForm,
  type IPromptFormData,
  type IPromptFormProps,
} from "../../../components/molecules";

export interface IPromptEditTemplateProps {
  /** Form mode */
  mode: "create" | "edit";
  /** Whether loading prompt data */
  isLoading?: boolean;
  /** Whether prompt was not found (edit mode) */
  notFound?: boolean;
  /** Current form values */
  values: IPromptFormData;
  /** Value change handler */
  onChange: (field: keyof IPromptFormData, value: unknown) => void;
  /** Submit handler */
  onSubmit: (e: React.FormEvent) => void;
  /** Cancel handler */
  onCancel: () => void;
  /** Publish handler */
  onPublish?: () => void;
  /** Archive handler */
  onArchive?: () => void;
  /** Current status */
  status?: IPromptFormProps["status"];
  /** Whether saving */
  isSubmitting?: boolean;
  /** Error message */
  error?: string;
}

/**
 * Prompt edit/create template
 *
 * Wraps PromptForm with loading and error states.
 */
export const PromptEditTemplate: React.FC<IPromptEditTemplateProps> = ({
  mode,
  isLoading = false,
  notFound = false,
  values,
  onChange,
  onSubmit,
  onCancel,
  onPublish,
  onArchive,
  status,
  isSubmitting,
  error,
}) => {
  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-body-secondary mt-2">Loading prompt...</p>
      </div>
    );
  }

  if (notFound) {
    return (
      <Alert variant="warning" className="text-center">
        <p className="mb-0 fw-medium">Prompt not found</p>
        <p className="mb-0 text-body-secondary">
          This prompt may have been deleted or you don't have access to it.
        </p>
      </Alert>
    );
  }

  return (
    <Row className="justify-content-center">
      <Col lg={10} xl={8}>
        <PromptForm
          mode={mode}
          values={values}
          onChange={onChange}
          onSubmit={onSubmit}
          onCancel={onCancel}
          onPublish={onPublish}
          onArchive={onArchive}
          status={status}
          isSubmitting={isSubmitting}
          error={error}
        />
      </Col>
    </Row>
  );
};

