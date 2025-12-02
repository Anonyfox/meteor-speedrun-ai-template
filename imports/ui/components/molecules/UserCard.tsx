import React from "react";
import { Button, Card, Stack } from "react-bootstrap";

interface IProps {
  /** User email address */
  email: string;
  /** User display name (optional) */
  displayName?: string;
  /** Account creation date */
  createdAt?: string;
  /** Logout handler */
  onLogout: () => void;
  /** Whether logout is in progress */
  isLoggingOut?: boolean;
}

/**
 * User profile card molecule
 *
 * Displays logged-in user information with logout action.
 */
export const UserCard: React.FC<IProps> = ({
  email,
  displayName,
  createdAt,
  onLogout,
  isLoggingOut = false,
}) => (
  <Card className="border-0 shadow-lg">
    <Card.Body className="p-4 p-md-5">
      <div className="text-center">
        {/* Avatar */}
        <div
          className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle mb-4"
          style={{ width: "5rem", height: "5rem", fontSize: "2rem" }}
        >
          {(displayName || email).charAt(0).toUpperCase()}
        </div>

        {/* User info */}
        <h2 className="fw-bold text-body-emphasis mb-1">
          {displayName || "Welcome!"}
        </h2>
        <p className="text-body-secondary mb-4">{email}</p>

        {/* Stats */}
        {createdAt && (
          <div className="bg-body-tertiary rounded-3 p-3 mb-4">
            <Stack direction="horizontal" className="justify-content-center">
              <div className="text-center">
                <small className="text-body-secondary d-block">
                  Member since
                </small>
                <span className="fw-semibold">{createdAt}</span>
              </div>
            </Stack>
          </div>
        )}

        {/* Actions */}
        <div className="d-grid gap-2">
          <Button
            variant="outline-danger"
            size="lg"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="fw-semibold"
          >
            {isLoggingOut ? "Signing out..." : "Sign Out"}
          </Button>
        </div>
      </div>
    </Card.Body>
  </Card>
);

