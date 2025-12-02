import React from "react";
import { Alert, Button, Card, Form, Spinner, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

interface IProps {
  /** Form mode: login or register */
  mode: "login" | "register";
  /** Form title */
  title: string;
  /** Submit button label */
  submitLabel: string;
  /** Error message to display */
  error?: string;
  /** Whether form is submitting */
  isLoading?: boolean;
  /** Current email value */
  email: string;
  /** Current password value */
  password: string;
  /** Email change handler */
  onEmailChange: (value: string) => void;
  /** Password change handler */
  onPasswordChange: (value: string) => void;
  /** Form submit handler */
  onSubmit: (e: React.FormEvent) => void;
  /** Link to alternate form (login <-> register) */
  alternateLink: {
    text: string;
    linkText: string;
    href: string;
  };
}

/**
 * Authentication form molecule
 *
 * Pure form component for login/register with modern card styling.
 * Handles display only - all logic lives in parent Page.
 */
export const AuthForm: React.FC<IProps> = ({
  mode,
  title,
  submitLabel,
  error,
  isLoading = false,
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  alternateLink,
}) => (
  <Card className="border-0 shadow-lg">
    <Card.Body className="p-4 p-md-5">
      <div className="text-center mb-4">
        <div
          className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 rounded-circle mb-3"
          style={{ width: "4rem", height: "4rem" }}
        >
          <span className="fs-2">{mode === "login" ? "👋" : "🚀"}</span>
        </div>
        <h2 className="fw-bold text-body-emphasis mb-1">{title}</h2>
        <p className="text-body-secondary mb-0">
          {mode === "login"
            ? "Welcome back! Please enter your details."
            : "Create your account to get started."}
        </p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      <Form onSubmit={onSubmit}>
        <Form.Group className="mb-3" controlId={`${mode}-email`}>
          <Form.Label className="fw-medium">Email address</Form.Label>
          <Form.Control
            type="email"
            placeholder="you@example.com"
            required
            size="lg"
            className="py-2"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            disabled={isLoading}
          />
        </Form.Group>

        <Form.Group className="mb-4" controlId={`${mode}-password`}>
          <Form.Label className="fw-medium">Password</Form.Label>
          <Form.Control
            type="password"
            placeholder={mode === "register" ? "Create a password" : "••••••••"}
            required
            size="lg"
            className="py-2"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            disabled={isLoading}
            minLength={mode === "register" ? 8 : undefined}
          />
          {mode === "register" && (
            <Form.Text className="text-body-secondary">
              Must be at least 8 characters.
            </Form.Text>
          )}
        </Form.Group>

        <div className="d-grid mb-4">
          <Button
            variant="primary"
            type="submit"
            size="lg"
            className="py-2 fw-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <Stack
                direction="horizontal"
                gap={2}
                className="justify-content-center"
              >
                <Spinner animation="border" size="sm" />
                <span>Please wait...</span>
              </Stack>
            ) : (
              submitLabel
            )}
          </Button>
        </div>

        <p className="text-center text-body-secondary mb-0">
          {alternateLink.text}{" "}
          <Link
            to={alternateLink.href}
            className="fw-semibold text-primary text-decoration-none"
          >
            {alternateLink.linkText}
          </Link>
        </p>
      </Form>
    </Card.Body>
  </Card>
);

